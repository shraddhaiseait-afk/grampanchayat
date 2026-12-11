const express = require('express');
const { body, validationResult } = require('express-validator');
const { dataService } = require('../utils/dataService');
const { VILLAGES, WARDS } = require('../utils/seedData');
const { protect, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { suggestCategory, suggestPriority, findPotentialDuplicates } = require('../utils/smartEngine');
const { sendCitizenAlert } = require('../utils/alertService');

const router = express.Router();

// Deterministic privacy-safe approximate coordinates for public map
function anonymizeCoordinates(coords, seedStr = '') {
  const lat = coords?.lat || 13.2927;
  const lng = coords?.lng || 77.5389;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 1000;
  }
  const jitterLat = ((hash % 21) - 10) * 0.00018;
  const jitterLng = (((hash >> 3) % 21) - 10) * 0.00018;
  return {
    lat: Number((lat + jitterLat).toFixed(5)),
    lng: Number((lng + jitterLng).toFixed(5))
  };
}

function toPublicComplaint(c) {
  return {
    _id: c._id,
    complaintId: c.complaintId,
    title: c.title,
    description: c.description,
    category: c.category,
    village: c.village,
    ward: c.ward,
    locationText: c.locationText,
    coordinates: anonymizeCoordinates(c.coordinates, c.complaintId),
    priority: c.priority,
    status: c.status,
    assignedDepartment: c.assignedDepartment ? { name: c.assignedDepartment.name, code: c.assignedDepartment.code } : null,
    expectedResolutionDate: c.expectedResolutionDate,
    resolvedAt: c.resolvedAt,
    resolutionRemarks: c.resolutionRemarks,
    statusHistory: c.statusHistory || [],
    citizenFeedback: c.citizenFeedback || null,
    submittedAt: c.submittedAt || c.createdAt,
    updatedAt: c.updatedAt
  };
}

// @route   GET /api/complaints/public
// @desc    Landing page stats, recent privacy-protected complaints, categories & map markers
router.get('/public', async (req, res, next) => {
  try {
    const [allComplaints, categories] = await Promise.all([
      dataService.getComplaints({}),
      dataService.getCategories()
    ]);

    const total = allComplaints.length;
    const resolvedList = allComplaints.filter((c) => c.status === 'Resolved');
    const resolved = resolvedList.length;
    const rejected = allComplaints.filter((c) => c.status === 'Rejected').length;
    const pending = total - resolved - rejected;

    let avgResolutionHours = 48;
    const withResolvedTime = resolvedList.filter((c) => c.resolvedAt && c.submittedAt);
    if (withResolvedTime.length > 0) {
      const totalHrs = withResolvedTime.reduce((sum, c) => {
        const diff = new Date(c.resolvedAt) - new Date(c.submittedAt);
        return sum + Math.max(2, diff / (1000 * 60 * 60));
      }, 0);
      avgResolutionHours = Math.round(totalHrs / withResolvedTime.length);
    }

    const categoryCounts = {};
    allComplaints.forEach((c) => {
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
    });

    const recentPublic = allComplaints.slice(0, 6).map(toPublicComplaint);
    const mapMarkers = allComplaints.map(toPublicComplaint);

    const successStories = resolvedList
      .filter((c) => c.citizenFeedback && c.citizenFeedback.rating >= 4)
      .slice(0, 4)
      .map(toPublicComplaint);

    res.json({
      success: true,
      stats: {
        total,
        resolved,
        pending,
        rejected,
        avgResolutionDays: Number((avgResolutionHours / 24).toFixed(1)),
        avgResolutionHours,
        resolutionRate: total ? Math.round((resolved / total) * 100) : 0
      },
      categoryCounts,
      categories: categories.filter((c) => c.isActive !== false),
      villages: VILLAGES,
      wards: WARDS,
      recentComplaints: recentPublic,
      mapMarkers,
      successStories
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/complaints/track/:complaintId
// @desc    Public complaint tracking by unique complaint ID (privacy protected)
router.get('/track/:complaintId', optionalAuth, async (req, res, next) => {
  try {
    const complaint = await dataService.findComplaintByIdOrCode(req.params.complaintId);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: `No complaint found with ID "${req.params.complaintId}". Please verify the Complaint ID (e.g. GPC-2026-0001).`
      });
    }

    const isOwner =
      req.user &&
      String(complaint.citizenId?._id || complaint.citizenId) === String(req.user._id);
    const isAdmin = req.user && ['admin', 'staff'].includes(req.user.role);

    if (isOwner || isAdmin) {
      return res.json({ success: true, complaint, isOwner, isAdmin });
    }

    // Privacy-safe public response
    res.json({
      success: true,
      complaint: toPublicComplaint(complaint),
      isOwner: false,
      isAdmin: false
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/complaints/analyze
// @desc    Smart categorization, priority suggestion, and duplicate detection
router.post('/analyze', optionalAuth, async (req, res, next) => {
  try {
    const { title = '', description = '', category = '', village = '', ward = '' } = req.body;
    const catResult = suggestCategory(title, description);
    const prioResult = suggestPriority(title, description);
    const existing = await dataService.getComplaints({});
    const duplicates = findPotentialDuplicates(
      { title, description, category: category || catResult.suggestedCategory, village, ward },
      existing
    );

    res.json({
      success: true,
      suggestedCategory: catResult.suggestedCategory,
      categoryConfidence: catResult.confidence,
      categoryKeywords: catResult.matchedKeywords,
      suggestedPriority: prioResult.suggestedPriority,
      priorityReason: prioResult.reason,
      priorityKeywords: prioResult.matchedKeywords,
      duplicates
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/complaints/my
// @desc    Citizen's own complaints
router.get('/my', protect, async (req, res, next) => {
  try {
    const { status, category, search } = req.query;
    const allMine = await dataService.getComplaints({ citizenId: req.user._id });
    const filtered = await dataService.getComplaints({
      citizenId: req.user._id,
      status,
      category,
      search
    });

    const stats = {
      total: allMine.length,
      resolved: allMine.filter((c) => c.status === 'Resolved').length,
      pending: allMine.filter((c) => !['Resolved', 'Rejected'].includes(c.status)).length,
      rejected: allMine.filter((c) => c.status === 'Rejected').length
    };

    res.json({ success: true, stats, complaints: filtered });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/complaints
// @desc    Submit a new complaint with optional evidence images
router.post(
  '/',
  protect,
  upload.array('evidence', 5),
  [
    body('title').trim().notEmpty().withMessage('Complaint title is required'),
    body('description').trim().isLength({ min: 10 }).withMessage('Please provide a detailed description (at least 10 characters)'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('village').trim().notEmpty().withMessage('Village / Gram Panchayat is required'),
    body('ward').trim().notEmpty().withMessage('Ward number is required'),
    body('locationText').trim().notEmpty().withMessage('Location details are required')
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const {
        title,
        description,
        category,
        village,
        ward,
        locationText,
        lat,
        lng,
        priority,
        isAnonymous,
        submittedAt
      } = req.body;

      const complaintId = await dataService.generateNextComplaintId();
      const prioAnalysis = suggestPriority(title, description);

      const evidenceImages = (req.files || []).map((f) => `/uploads/${f.filename}`);
      const anonFlag = isAnonymous === true || isAnonymous === 'true';

      const created = await dataService.createComplaint({
        complaintId,
        citizenId: req.user._id,
        title,
        description,
        category,
        village,
        ward,
        locationText,
        coordinates: {
          lat: lat ? parseFloat(lat) : 13.2927,
          lng: lng ? parseFloat(lng) : 77.5389
        },
        priority: priority || prioAnalysis.suggestedPriority || 'Medium',
        suggestedPriority: prioAnalysis.suggestedPriority,
        status: 'Submitted',
        evidenceImages,
        isAnonymous: anonFlag,
        expectedResolutionDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        submittedAt: submittedAt ? new Date(submittedAt).toISOString() : new Date().toISOString(),
        statusHistory: [
          {
            status: 'Submitted',
            remark: anonFlag ? 'Submitted anonymously via GramConnect.' : 'Complaint submitted via GramConnect.',
            updatedByName: anonFlag ? 'Anonymous Citizen' : req.user.name,
            updatedByRole: 'citizen',
            timestamp: new Date().toISOString()
          }
        ],
        additionalInfo: []
      });

      // Notify citizen via In-App + SMS/Email alert log
      await sendCitizenAlert({
        userId: req.user._id,
        complaintRef: created._id,
        complaintId: created.complaintId,
        title: 'Complaint Registered',
        message: `Your complaint ${created.complaintId} (${created.title}) has been submitted and queued for verification.`,
        type: 'submitted',
        mobile: req.user.mobile,
        email: req.user.email
      });

      // Notify Panchayat staff and admins
      const staffAndAdmins = await dataService.getStaffAndAdminUsers();
      for (const official of staffAndAdmins) {
        await sendCitizenAlert({
          userId: official._id,
          complaintRef: created._id,
          complaintId: created.complaintId,
          title: `New ${created.priority} Priority Complaint`,
          message: `${created.complaintId} in ${created.village} (${created.ward}): ${created.title}`,
          type: 'submitted',
          mobile: official.mobile,
          email: official.email
        });
      }

      res.status(201).json({
        success: true,
        message: 'Complaint submitted successfully',
        complaint: created
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   GET /api/complaints/:id
// @desc    Get single complaint details (only owner or admin)
router.get('/:id', protect, async (req, res, next) => {
  try {
    const complaint = await dataService.findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }
    const ownerId = String(complaint.citizenId?._id || complaint.citizenId);
    if (!['admin', 'staff'].includes(req.user.role) && ownerId !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You are not authorized to view this complaint.' });
    }
    res.json({ success: true, complaint });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/complaints/:id
// @desc    Edit complaint before verification OR add additional information
router.put('/:id', protect, async (req, res, next) => {
  try {
    const complaint = await dataService.findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }
    const ownerId = String(complaint.citizenId?._id || complaint.citizenId);
    if (ownerId !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this complaint.' });
    }

    // Adding supplementary note (allowed on any non-rejected complaint)
    if (req.body.additionalNote && req.body.additionalNote.trim()) {
      const updatedInfo = [
        ...(complaint.additionalInfo || []),
        {
          note: req.body.additionalNote.trim(),
          addedBy: complaint.isAnonymous ? 'Anonymous Citizen' : req.user.name,
          timestamp: new Date().toISOString()
        }
      ];
      const updated = await dataService.updateComplaint(complaint._id, { additionalInfo: updatedInfo });
      return res.json({ success: true, message: 'Additional information added.', complaint: updated });
    }

    // Editing core details only allowed before verification
    if (complaint.status !== 'Submitted') {
      return res.status(400).json({
        success: false,
        message: 'Core details can only be edited while the complaint is in "Submitted" state prior to verification.'
      });
    }

    const updates = {};
    ['title', 'description', 'category', 'village', 'ward', 'locationText', 'priority'].forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    if (req.body.coordinates) updates.coordinates = req.body.coordinates;

    const history = [
      ...(complaint.statusHistory || []),
      {
        status: complaint.status,
        remark: 'Complaint details updated by citizen prior to verification.',
        updatedByName: complaint.isAnonymous ? 'Anonymous Citizen' : req.user.name,
        updatedByRole: 'citizen',
        timestamp: new Date().toISOString()
      }
    ];
    updates.statusHistory = history;

    const updated = await dataService.updateComplaint(complaint._id, updates);
    res.json({ success: true, message: 'Complaint updated successfully.', complaint: updated });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/complaints/:id/cancel
// @desc    Citizen cancels complaint before processing
router.post('/:id/cancel', protect, async (req, res, next) => {
  try {
    const complaint = await dataService.findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }
    const ownerId = String(complaint.citizenId?._id || complaint.citizenId);
    if (ownerId !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the complainant can cancel this complaint.' });
    }
    if (!['Submitted', 'Verified'].includes(complaint.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a complaint once processing/field work has started.'
      });
    }

    const reason = req.body.reason?.trim() || 'Cancelled by citizen prior to processing.';
    const history = [
      ...(complaint.statusHistory || []),
      {
        status: 'Rejected',
        remark: `Cancelled by citizen: ${reason}`,
        updatedByName: complaint.isAnonymous ? 'Anonymous Citizen' : req.user.name,
        updatedByRole: 'citizen',
        timestamp: new Date().toISOString()
      }
    ];

    const updated = await dataService.updateComplaint(complaint._id, {
      status: 'Rejected',
      resolutionRemarks: `Cancelled by citizen: ${reason}`,
      statusHistory: history
    });

    res.json({ success: true, message: 'Complaint cancelled.', complaint: updated });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/complaints/:id/reopen
// @desc    Reopen a resolved complaint if the issue persists
router.post('/:id/reopen', protect, async (req, res, next) => {
  try {
    const complaint = await dataService.findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }
    const ownerId = String(complaint.citizenId?._id || complaint.citizenId);
    if (ownerId !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the citizen who filed this complaint can reopen it.' });
    }
    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ success: false, message: 'Only resolved complaints can be reopened.' });
    }

    const reason = req.body.reason?.trim() || 'Issue has not been fully resolved.';
    const history = [
      ...(complaint.statusHistory || []),
      {
        status: 'Reopened',
        remark: `Reopened by citizen: ${reason}`,
        updatedByName: complaint.isAnonymous ? 'Anonymous Citizen' : req.user.name,
        updatedByRole: 'citizen',
        timestamp: new Date().toISOString()
      }
    ];

    const updated = await dataService.updateComplaint(complaint._id, {
      status: 'Reopened',
      resolvedAt: null,
      resolutionRemarks: `Reopened: ${reason}`,
      statusHistory: history
    });

    const staffAndAdmins = await dataService.getStaffAndAdminUsers();
    for (const official of staffAndAdmins) {
      await sendCitizenAlert({
        userId: official._id,
        complaintRef: updated._id,
        complaintId: updated.complaintId,
        title: 'Complaint Reopened',
        message: `${updated.complaintId} was reopened by citizen: ${reason}`,
        type: 'reopened',
        mobile: official.mobile,
        email: official.email
      });
    }

    res.json({ success: true, message: 'Complaint reopened for re-inspection.', complaint: updated });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/complaints/:id/feedback
// @desc    Rate and review resolution experience
router.post('/:id/feedback', protect, async (req, res, next) => {
  try {
    const complaint = await dataService.findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }
    const ownerId = String(complaint.citizenId?._id || complaint.citizenId);
    if (ownerId !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to rate this complaint.' });
    }
    if (complaint.status !== 'Resolved') {
      return res.status(400).json({ success: false, message: 'Feedback can only be submitted for resolved complaints.' });
    }

    const rating = Number(req.body.rating);
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Please provide a rating between 1 and 5 stars.' });
    }

    const updated = await dataService.updateComplaint(complaint._id, {
      citizenFeedback: {
        rating,
        comment: (req.body.comment || '').trim(),
        submittedAt: new Date().toISOString()
      }
    });

    res.json({ success: true, message: 'Thank you for your feedback!', complaint: updated });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
