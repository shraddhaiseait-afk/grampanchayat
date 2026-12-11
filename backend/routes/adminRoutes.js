const express = require('express');
const { dataService, seedIfEmpty } = require('../utils/dataService');
const { protect, authorize } = require('../middleware/auth');
const { sendCitizenAlert } = require('../utils/alertService');

const router = express.Router();

// Panchayat Staff and Admin/Officer can access complaint processing & reports
router.use(protect, authorize('staff', 'admin'));

// @route   GET /api/admin/complaints
// @desc    Get all complaints with full filtering (including overdue)
router.get('/complaints', async (req, res, next) => {
  try {
    const { search, village, ward, category, priority, status, startDate, endDate, overdue } = req.query;
    const complaints = await dataService.getComplaints({
      search,
      village,
      ward,
      category,
      priority,
      status,
      startDate,
      endDate,
      overdue
    });
    res.json({ success: true, count: complaints.length, complaints });
  } catch (error) {
    next(error);
  }
});

// @route   PATCH /api/admin/complaints/:id/status
// @desc    Update complaint status, assign dept/officer, priority, expected date, remarks
router.patch('/complaints/:id/status', async (req, res, next) => {
  try {
    const complaint = await dataService.findComplaintByIdOrCode(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found.' });
    }

    const {
      status,
      assignedDepartment,
      assignedOfficer,
      expectedResolutionDate,
      priority,
      remark
    } = req.body;

    const updates = {};
    const newStatus = status || complaint.status;
    updates.status = newStatus;

    if (assignedDepartment !== undefined) updates.assignedDepartment = assignedDepartment || null;
    if (assignedOfficer !== undefined) updates.assignedOfficer = assignedOfficer || null;
    if (expectedResolutionDate !== undefined) {
      updates.expectedResolutionDate = expectedResolutionDate ? new Date(expectedResolutionDate).toISOString() : null;
    }
    if (priority) updates.priority = priority;
    if (remark !== undefined && remark.trim() !== '') {
      updates.resolutionRemarks = remark.trim();
    }

    if (newStatus === 'Resolved' && !complaint.resolvedAt) {
      updates.resolvedAt = new Date().toISOString();
    } else if (newStatus !== 'Resolved') {
      updates.resolvedAt = null;
    }

    const historyRemark =
      remark?.trim() ||
      (newStatus !== complaint.status
        ? `Status updated to ${newStatus} by ${req.user.name}.`
        : `Complaint assignment / details updated by ${req.user.name}.`);

    updates.statusHistory = [
      ...(complaint.statusHistory || []),
      {
        status: newStatus,
        remark: historyRemark,
        updatedByName: req.user.name,
        updatedByRole: req.user.role,
        timestamp: new Date().toISOString()
      }
    ];

    const updated = await dataService.updateComplaint(complaint._id, updates);

    // Trigger In-App + SMS & Email alert for the citizen
    const citizenObjectId = complaint.citizenId?._id || complaint.citizenId;
    if (citizenObjectId) {
      let notifType = 'status_change';
      let notifTitle = `Complaint ${newStatus}`;
      if (newStatus === 'Verified') {
        notifType = 'verified';
        notifTitle = 'Complaint Verified';
      } else if (newStatus === 'Assigned') {
        notifType = 'assigned';
        notifTitle = 'Department / Officer Assigned';
      } else if (newStatus === 'Resolved') {
        notifType = 'resolved';
        notifTitle = 'Complaint Resolved';
      } else if (newStatus === 'Rejected') {
        notifType = 'rejected';
        notifTitle = 'Complaint Closed / Rejected';
      }

      await sendCitizenAlert({
        userId: citizenObjectId,
        complaintRef: updated._id,
        complaintId: updated.complaintId,
        title: notifTitle,
        message: `${updated.complaintId}: ${historyRemark}`,
        type: notifType,
        mobile: complaint.citizenId?.mobile,
        email: complaint.citizenId?.email
      });
    }

    res.json({ success: true, message: 'Complaint updated successfully.', complaint: updated });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/analytics
// @desc    Comprehensive analytics for Recharts
router.get('/analytics', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const [complaints, departments] = await Promise.all([
      dataService.getComplaints({ startDate, endDate }),
      dataService.getDepartments()
    ]);

    const total = complaints.length;
    const resolvedList = complaints.filter((c) => c.status === 'Resolved');
    const resolved = resolvedList.length;
    const rejected = complaints.filter((c) => c.status === 'Rejected').length;
    const reopened = complaints.filter((c) => c.status === 'Reopened').length;
    const pending = total - resolved - rejected;
    const nowTime = Date.now();
    const overdueList = complaints.filter(
      (c) =>
        !['Resolved', 'Rejected'].includes(c.status) &&
        c.expectedResolutionDate &&
        new Date(c.expectedResolutionDate).getTime() < nowTime
    );
    const overdue = overdueList.length;

    let avgResolutionDays = 0;
    const resolvedWithTime = resolvedList.filter((c) => c.resolvedAt && c.submittedAt);
    if (resolvedWithTime.length > 0) {
      const totalDays = resolvedWithTime.reduce((sum, c) => {
        const diff = (new Date(c.resolvedAt) - new Date(c.submittedAt)) / (1000 * 60 * 60 * 24);
        return sum + Math.max(0.2, diff);
      }, 0);
      avgResolutionDays = Number((totalDays / resolvedWithTime.length).toFixed(1));
    }

    // Monthly trend
    const monthMap = {};
    complaints.forEach((c) => {
      const d = new Date(c.submittedAt || c.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      if (!monthMap[key]) {
        monthMap[key] = { key, month: label, received: 0, resolved: 0, pending: 0 };
      }
      monthMap[key].received += 1;
      if (c.status === 'Resolved') monthMap[key].resolved += 1;
      else if (c.status !== 'Rejected') monthMap[key].pending += 1;
    });
    const monthlyTrend = Object.values(monthMap).sort((a, b) => a.key.localeCompare(b.key));

    // Category distribution
    const catMap = {};
    complaints.forEach((c) => {
      if (!catMap[c.category]) {
        catMap[c.category] = { name: c.category, total: 0, resolved: 0, pending: 0 };
      }
      catMap[c.category].total += 1;
      if (c.status === 'Resolved') catMap[c.category].resolved += 1;
      else if (c.status !== 'Rejected') catMap[c.category].pending += 1;
    });
    const categoryDistribution = Object.values(catMap).sort((a, b) => b.total - a.total);

    // Ward-wise distribution
    const wardMap = {};
    complaints.forEach((c) => {
      const w = c.ward || 'Unassigned';
      if (!wardMap[w]) wardMap[w] = { ward: w, total: 0, resolved: 0, pending: 0 };
      wardMap[w].total += 1;
      if (c.status === 'Resolved') wardMap[w].resolved += 1;
      else if (c.status !== 'Rejected') wardMap[w].pending += 1;
    });
    const wardDistribution = Object.values(wardMap).sort((a, b) => a.ward.localeCompare(b.ward));

    // Village-wise distribution (PPT Reports module)
    const villageMap = {};
    complaints.forEach((c) => {
      const v = c.village || 'Unassigned';
      if (!villageMap[v]) villageMap[v] = { village: v, total: 0, resolved: 0, pending: 0, overdue: 0 };
      villageMap[v].total += 1;
      if (c.status === 'Resolved') villageMap[v].resolved += 1;
      else if (c.status !== 'Rejected') {
        villageMap[v].pending += 1;
        if (c.expectedResolutionDate && new Date(c.expectedResolutionDate).getTime() < nowTime) {
          villageMap[v].overdue += 1;
        }
      }
    });
    const villageDistribution = Object.values(villageMap).sort((a, b) => b.total - a.total);

    // Department performance
    const deptPerformance = departments.map((d) => {
      const deptComplaints = complaints.filter(
        (c) => String(c.assignedDepartment?._id || c.assignedDepartment) === String(d._id)
      );
      const deptResolved = deptComplaints.filter((c) => c.status === 'Resolved');
      const withDur = deptResolved.filter((c) => c.resolvedAt && c.submittedAt);
      const avgDays = withDur.length
        ? Number(
            (
              withDur.reduce(
                (s, c) => s + Math.max(0.2, (new Date(c.resolvedAt) - new Date(c.submittedAt)) / 86400000),
                0
              ) / withDur.length
            ).toFixed(1)
          )
        : 0;
      return {
        name: d.code,
        fullName: d.name,
        assigned: deptComplaints.length,
        resolved: deptResolved.length,
        pending: deptComplaints.length - deptResolved.length,
        resolutionRate: deptComplaints.length ? Math.round((deptResolved.length / deptComplaints.length) * 100) : 0,
        avgResolutionDays: avgDays
      };
    });

    // Status breakdown
    const statuses = ['Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved', 'Reopened', 'Rejected'];
    const statusBreakdown = statuses.map((s) => ({
      name: s,
      value: complaints.filter((c) => c.status === s).length
    }));

    res.json({
      success: true,
      summary: {
        total,
        resolved,
        pending,
        overdue,
        rejected,
        reopened,
        resolutionRate: total ? Math.round((resolved / total) * 100) : 0,
        avgResolutionDays
      },
      monthlyTrend,
      categoryDistribution,
      wardDistribution,
      villageDistribution,
      deptPerformance,
      statusBreakdown,
      overdueComplaints: overdueList.map((c) => ({
        _id: c._id,
        complaintId: c.complaintId,
        title: c.title,
        village: c.village,
        ward: c.ward,
        category: c.category,
        status: c.status,
        priority: c.priority,
        expectedResolutionDate: c.expectedResolutionDate,
        assignedDepartment: c.assignedDepartment?.name || 'Unassigned'
      }))
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/admin/analytics/export
// @desc    Download CSV report of complaints
router.get('/analytics/export', async (req, res, next) => {
  try {
    const { startDate, endDate, status, category, village, ward } = req.query;
    const complaints = await dataService.getComplaints({ startDate, endDate, status, category, village, ward });

    const escapeCsv = (val) => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };

    const headers = [
      'Complaint ID',
      'Title',
      'Category',
      'Village',
      'Ward',
      'Location',
      'Priority',
      'Status',
      'Department',
      'Officer',
      'Submitted Date',
      'Expected Resolution Date',
      'Resolved Date',
      'Citizen Name',
      'Remarks'
    ];

    const rows = complaints.map((c) => [
      c.complaintId,
      c.title,
      c.category,
      c.village,
      c.ward,
      c.locationText,
      c.priority,
      c.status,
      c.assignedDepartment?.name || 'Unassigned',
      c.assignedOfficer?.name || 'Unassigned',
      c.submittedAt ? new Date(c.submittedAt).toISOString().split('T')[0] : '',
      c.expectedResolutionDate ? new Date(c.expectedResolutionDate).toISOString().split('T')[0] : '',
      c.resolvedAt ? new Date(c.resolvedAt).toISOString().split('T')[0] : '',
      c.isAnonymous ? 'Anonymous' : c.citizenId?.name || 'Citizen',
      c.resolutionRemarks || ''
    ]);

    const csv = [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="gramconnect-complaints-report.csv"');
    res.send(csv);
  } catch (error) {
    next(error);
  }
});

// Departments CRUD
router.get('/departments', async (req, res, next) => {
  try {
    const departments = await dataService.getDepartments();
    res.json({ success: true, departments });
  } catch (error) {
    next(error);
  }
});

router.post('/departments', authorize('admin'), async (req, res, next) => {
  try {
    const dept = await dataService.createDepartment(req.body);
    res.status(201).json({ success: true, department: dept });
  } catch (error) {
    next(error);
  }
});

router.put('/departments/:id', authorize('admin'), async (req, res, next) => {
  try {
    const dept = await dataService.updateDepartment(req.params.id, req.body);
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, department: dept });
  } catch (error) {
    next(error);
  }
});

// Officers CRUD
router.get('/officers', async (req, res, next) => {
  try {
    const officers = await dataService.getOfficers();
    res.json({ success: true, officers });
  } catch (error) {
    next(error);
  }
});

router.post('/officers', authorize('admin'), async (req, res, next) => {
  try {
    const officer = await dataService.createOfficer(req.body);
    res.status(201).json({ success: true, officer });
  } catch (error) {
    next(error);
  }
});

router.put('/officers/:id', authorize('admin'), async (req, res, next) => {
  try {
    const officer = await dataService.updateOfficer(req.params.id, req.body);
    if (!officer) return res.status(404).json({ success: false, message: 'Officer not found' });
    res.json({ success: true, officer });
  } catch (error) {
    next(error);
  }
});

// Citizens management (Admin only)
router.get('/citizens', authorize('admin'), async (req, res, next) => {
  try {
    const [citizens, complaints] = await Promise.all([
      dataService.getAllCitizens(),
      dataService.getComplaints({})
    ]);

    const enriched = citizens.map((c) => {
      const mine = complaints.filter((comp) => String(comp.citizenId?._id || comp.citizenId) === String(c._id));
      return {
        ...c,
        totalComplaints: mine.length,
        resolvedComplaints: mine.filter((comp) => comp.status === 'Resolved').length
      };
    });

    res.json({ success: true, citizens: enriched });
  } catch (error) {
    next(error);
  }
});

router.patch('/citizens/:id', authorize('admin'), async (req, res, next) => {
  try {
    const updated = await dataService.updateUser(req.params.id, { isActive: req.body.isActive });
    if (!updated) return res.status(404).json({ success: false, message: 'Citizen not found' });
    res.json({ success: true, citizen: updated });
  } catch (error) {
    next(error);
  }
});

// Categories management
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await dataService.getCategories();
    res.json({ success: true, categories });
  } catch (error) {
    next(error);
  }
});

router.post('/categories', authorize('admin'), async (req, res, next) => {
  try {
    const category = await dataService.createCategory(req.body);
    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
});

router.put('/categories/:id', authorize('admin'), async (req, res, next) => {
  try {
    const category = await dataService.updateCategory(req.params.id, req.body);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, category });
  } catch (error) {
    next(error);
  }
});

// Reset Demo Data
router.post('/demo/reset', authorize('admin'), async (req, res, next) => {
  try {
    await seedIfEmpty(true);
    res.json({ success: true, message: 'Demo data restored to initial state.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
