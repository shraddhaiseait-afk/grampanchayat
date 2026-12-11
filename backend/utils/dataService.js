const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { isMongoConnected } = require('../config/db');
const { generateSeedBundle } = require('./seedData');

const User = require('../models/User');
const Department = require('../models/Department');
const Officer = require('../models/Officer');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const Category = require('../models/Category');

const DEMO_DB_PATH = path.join(__dirname, '..', 'data', 'demo-db.json');

let memoryStore = {
  users: [],
  departments: [],
  officers: [],
  complaints: [],
  notifications: [],
  categories: []
};

function genId() {
  return crypto.randomBytes(12).toString('hex');
}

function saveDemoStore() {
  const dir = path.dirname(DEMO_DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DEMO_DB_PATH, JSON.stringify(memoryStore, null, 2), 'utf8');
}

function loadDemoStore() {
  if (fs.existsSync(DEMO_DB_PATH)) {
    try {
      const raw = fs.readFileSync(DEMO_DB_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      memoryStore = {
        users: parsed.users || [],
        departments: parsed.departments || [],
        officers: parsed.officers || [],
        complaints: parsed.complaints || [],
        notifications: parsed.notifications || [],
        categories: parsed.categories || []
      };
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

async function seedIfEmpty(forceReset = false) {
  const bundle = await generateSeedBundle();

  if (isMongoConnected()) {
    const userCount = await User.countDocuments();
    if (userCount > 0 && !forceReset) return;

    if (forceReset) {
      await Promise.all([
        User.deleteMany({}),
        Department.deleteMany({}),
        Officer.deleteMany({}),
        Complaint.deleteMany({}),
        Notification.deleteMany({}),
        Category.deleteMany({})
      ]);
    }

    await Category.insertMany(bundle.DEFAULT_CATEGORIES);
    const createdDepts = await Department.insertMany(bundle.DEFAULT_DEPARTMENTS);
    const deptByCode = {};
    createdDepts.forEach((d) => {
      deptByCode[d.code] = d;
    });

    // Insert users directly using collection or User.insertMany (password already hashed in bundle)
    const createdUsers = await User.collection.insertMany(
      bundle.users.map((u) => ({ ...u, createdAt: new Date(), updatedAt: new Date() }))
    );
    const userIds = Object.values(createdUsers.insertedIds);

    const createdOfficers = await Officer.insertMany(
      bundle.officerTemplates.map((o) => ({
        name: o.name,
        designation: o.designation,
        email: o.email,
        mobile: o.mobile,
        department: deptByCode[o.deptCode]._id,
        assignedWards: o.assignedWards,
        isActive: true
      }))
    );

    const complaintDocs = bundle.sampleComplaints.map((c) => ({
      complaintId: c.complaintId,
      citizenId: userIds[c.citizenIndex],
      title: c.title,
      description: c.description,
      category: c.category,
      village: c.village,
      ward: c.ward,
      locationText: c.locationText,
      coordinates: c.coordinates,
      priority: c.priority,
      suggestedPriority: c.suggestedPriority,
      status: c.status,
      assignedDepartment: c.deptCode ? deptByCode[c.deptCode]._id : null,
      assignedOfficer: c.officerIndex !== null && c.officerIndex !== undefined ? createdOfficers[c.officerIndex]._id : null,
      evidenceImages: [],
      isAnonymous: c.isAnonymous,
      expectedResolutionDate: c.expectedResolutionDate,
      resolvedAt: c.resolvedAt || null,
      resolutionRemarks: c.resolutionRemarks,
      statusHistory: c.history,
      additionalInfo: [],
      citizenFeedback: c.citizenFeedback || undefined,
      submittedAt: c.submittedAt,
      createdAt: c.submittedAt,
      updatedAt: c.history[c.history.length - 1]?.timestamp || c.submittedAt
    }));

    const insertedComplaints = await Complaint.insertMany(complaintDocs);

    // Seed sample notifications for citizen 0 and admin
    const notifDocs = [
      {
        userId: userIds[0],
        complaintRef: insertedComplaints[0]._id,
        complaintId: insertedComplaints[0].complaintId,
        title: 'Complaint Resolved',
        message: 'Your complaint GPC-2026-0001 (Main drinking water pipeline burst) has been resolved.',
        type: 'resolved',
        isRead: false
      },
      {
        userId: userIds[0],
        complaintRef: insertedComplaints[2]._id,
        complaintId: insertedComplaints[2].complaintId,
        title: 'Officer Assigned',
        message: 'Sri Kiran Kumar has been assigned to GPC-2026-0003 (6 LED street lights not working).',
        type: 'assigned',
        isRead: false
      },
      {
        userId: userIds[0],
        complaintRef: insertedComplaints[5]._id,
        complaintId: insertedComplaints[5].complaintId,
        title: 'Work In Progress',
        message: 'ESCOM & Panchayat team is currently on site for emergency complaint GPC-2026-0006.',
        type: 'status_change',
        isRead: true
      },
      {
        userId: userIds[4],
        complaintRef: insertedComplaints[5]._id,
        complaintId: insertedComplaints[5].complaintId,
        title: 'Emergency Priority Alert',
        message: 'GPC-2026-0006 reported near Anganwadi Center #2 requires urgent attention.',
        type: 'submitted',
        isRead: false
      }
    ];
    await Notification.insertMany(notifDocs);
    console.log('[Seed] MongoDB seeded with realistic GramConnect demo data.');
    return;
  }

  // Demo JSON Store Mode
  if (!forceReset && loadDemoStore() && memoryStore.users.length > 0) {
    console.log('[Seed] Loaded existing Demo Persistence database.');
    return;
  }

  const now = new Date().toISOString();
  const categories = bundle.DEFAULT_CATEGORIES.map((c) => ({ _id: genId(), ...c, createdAt: now, updatedAt: now }));
  const departments = bundle.DEFAULT_DEPARTMENTS.map((d) => ({ _id: genId(), ...d, createdAt: now, updatedAt: now }));
  const deptByCode = {};
  departments.forEach((d) => {
    deptByCode[d.code] = d;
  });

  const users = bundle.users.map((u) => ({ _id: genId(), ...u, createdAt: now, updatedAt: now }));
  const officers = bundle.officerTemplates.map((o) => ({
    _id: genId(),
    name: o.name,
    designation: o.designation,
    email: o.email,
    mobile: o.mobile,
    department: deptByCode[o.deptCode]._id,
    assignedWards: o.assignedWards,
    isActive: true,
    createdAt: now,
    updatedAt: now
  }));

  const complaints = bundle.sampleComplaints.map((c) => ({
    _id: genId(),
    complaintId: c.complaintId,
    citizenId: users[c.citizenIndex]._id,
    title: c.title,
    description: c.description,
    category: c.category,
    village: c.village,
    ward: c.ward,
    locationText: c.locationText,
    coordinates: c.coordinates,
    priority: c.priority,
    suggestedPriority: c.suggestedPriority,
    status: c.status,
    assignedDepartment: c.deptCode ? deptByCode[c.deptCode]._id : null,
    assignedOfficer: c.officerIndex !== null && c.officerIndex !== undefined ? officers[c.officerIndex]._id : null,
    evidenceImages: [],
    isAnonymous: c.isAnonymous,
    expectedResolutionDate: c.expectedResolutionDate ? c.expectedResolutionDate.toISOString() : null,
    resolvedAt: c.resolvedAt ? c.resolvedAt.toISOString() : null,
    resolutionRemarks: c.resolutionRemarks || '',
    statusHistory: c.history.map((h) => ({ ...h, timestamp: h.timestamp.toISOString() })),
    additionalInfo: [],
    citizenFeedback: c.citizenFeedback
      ? { ...c.citizenFeedback, submittedAt: c.citizenFeedback.submittedAt.toISOString() }
      : null,
    submittedAt: c.submittedAt.toISOString(),
    createdAt: c.submittedAt.toISOString(),
    updatedAt: (c.history[c.history.length - 1]?.timestamp || c.submittedAt).toISOString()
  }));

  const notifications = [
    {
      _id: genId(),
      userId: users[0]._id,
      complaintRef: complaints[0]._id,
      complaintId: complaints[0].complaintId,
      title: 'Complaint Resolved',
      message: 'Your complaint GPC-2026-0001 (Main drinking water pipeline burst) has been resolved.',
      type: 'resolved',
      channels: { inApp: true, sms: 'Simulated SMS (Demo Mode)', email: 'Simulated Email (Demo Mode)' },
      isRead: false,
      createdAt: now,
      updatedAt: now
    },
    {
      _id: genId(),
      userId: users[0]._id,
      complaintRef: complaints[2]._id,
      complaintId: complaints[2].complaintId,
      title: 'Officer Assigned',
      message: 'Sri Kiran Kumar has been assigned to GPC-2026-0003 (6 LED street lights not working).',
      type: 'assigned',
      channels: { inApp: true, sms: 'Simulated SMS (Demo Mode)', email: 'Simulated Email (Demo Mode)' },
      isRead: false,
      createdAt: now,
      updatedAt: now
    },
    {
      _id: genId(),
      userId: users[0]._id,
      complaintRef: complaints[5]._id,
      complaintId: complaints[5].complaintId,
      title: 'Work In Progress',
      message: 'ESCOM & Panchayat team is currently on site for emergency complaint GPC-2026-0006.',
      type: 'status_change',
      isRead: true,
      createdAt: now,
      updatedAt: now
    },
    {
      _id: genId(),
      userId: users[4]._id,
      complaintRef: complaints[5]._id,
      complaintId: complaints[5].complaintId,
      title: 'Emergency Priority Alert',
      message: 'GPC-2026-0006 reported near Anganwadi Center #2 requires urgent attention.',
      type: 'submitted',
      isRead: false,
      createdAt: now,
      updatedAt: now
    }
  ];

  memoryStore = { users, departments, officers, complaints, notifications, categories };
  saveDemoStore();
  console.log('[Seed] Demo Persistence store initialized with 18 realistic complaints.');
}

function hydrateComplaint(c) {
  if (!c) return null;
  const citizen = memoryStore.users.find((u) => u._id === c.citizenId);
  const dept = c.assignedDepartment
    ? memoryStore.departments.find((d) => d._id === c.assignedDepartment)
    : null;
  const officer = c.assignedOfficer
    ? memoryStore.officers.find((o) => o._id === c.assignedOfficer)
    : null;

  return {
    ...c,
    citizenId: citizen
      ? { _id: citizen._id, name: citizen.name, email: citizen.email, mobile: citizen.mobile, village: citizen.village, ward: citizen.ward }
      : c.citizenId,
    assignedDepartment: dept ? { _id: dept._id, name: dept.name, code: dept.code, contactPhone: dept.contactPhone } : null,
    assignedOfficer: officer ? { _id: officer._id, name: officer.name, designation: officer.designation, mobile: officer.mobile } : null
  };
}

function sanitizeUser(u) {
  if (!u) return null;
  const copy = { ...u };
  delete copy.password;
  return copy;
}

const dataService = {
  async findUserByEmail(email, includePassword = false) {
    const normalized = String(email).toLowerCase().trim();
    if (isMongoConnected()) {
      const q = User.findOne({ email: normalized });
      if (includePassword) q.select('+password');
      return q.lean();
    }
    const u = memoryStore.users.find((x) => x.email.toLowerCase() === normalized);
    if (!u) return null;
    return includePassword ? { ...u } : sanitizeUser(u);
  },

  async findUserByMobile(mobile, includePassword = false) {
    const normalized = String(mobile).trim();
    if (isMongoConnected()) {
      const q = User.findOne({ mobile: normalized });
      if (includePassword) q.select('+password');
      return q.lean();
    }
    const u = memoryStore.users.find((x) => x.mobile === normalized);
    if (!u) return null;
    return includePassword ? { ...u } : sanitizeUser(u);
  },

  async findUserById(id) {
    if (isMongoConnected()) {
      return User.findById(id).lean();
    }
    const u = memoryStore.users.find((x) => x._id === String(id));
    return sanitizeUser(u);
  },

  async createUser(payload) {
    if (isMongoConnected()) {
      const u = await User.create(payload);
      return sanitizeUser(u.toObject());
    }
    const existing = memoryStore.users.find((x) => x.email.toLowerCase() === payload.email.toLowerCase());
    if (existing) {
      const err = new Error('An account with this email already exists.');
      err.statusCode = 409;
      throw err;
    }
    const hashedPassword = await bcrypt.hash(payload.password, 10);
    const now = new Date().toISOString();
    const user = {
      _id: genId(),
      name: payload.name,
      email: payload.email.toLowerCase().trim(),
      mobile: payload.mobile,
      village: payload.village,
      ward: payload.ward || 'Ward 1',
      password: hashedPassword,
      role: payload.role || 'citizen',
      isMobileVerified: Boolean(payload.isMobileVerified),
      isActive: true,
      preferredLanguage: payload.preferredLanguage || 'en',
      createdAt: now,
      updatedAt: now
    };
    memoryStore.users.push(user);
    saveDemoStore();
    return sanitizeUser(user);
  },

  async updateUser(id, updates) {
    if (isMongoConnected()) {
      const u = await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
      return sanitizeUser(u);
    }
    const idx = memoryStore.users.findIndex((x) => x._id === String(id));
    if (idx === -1) return null;
    memoryStore.users[idx] = { ...memoryStore.users[idx], ...updates, updatedAt: new Date().toISOString() };
    saveDemoStore();
    return sanitizeUser(memoryStore.users[idx]);
  },

  async updateUserPassword(id, newPassword) {
    if (isMongoConnected()) {
      const u = await User.findById(id);
      if (!u) return null;
      u.password = newPassword;
      await u.save();
      return sanitizeUser(u.toObject());
    }
    const idx = memoryStore.users.findIndex((x) => x._id === String(id));
    if (idx === -1) return null;
    memoryStore.users[idx].password = await bcrypt.hash(newPassword, 10);
    memoryStore.users[idx].updatedAt = new Date().toISOString();
    saveDemoStore();
    return sanitizeUser(memoryStore.users[idx]);
  },

  async getAllCitizens() {
    if (isMongoConnected()) {
      return User.find({ role: 'citizen' }).sort({ createdAt: -1 }).lean();
    }
    return memoryStore.users
      .filter((u) => u.role === 'citizen')
      .map(sanitizeUser)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  async generateNextComplaintId() {
    const year = new Date().getFullYear();
    const prefix = `GPC-${year}-`;
    if (isMongoConnected()) {
      const latest = await Complaint.findOne({ complaintId: new RegExp(`^${prefix}`) })
        .sort({ complaintId: -1 })
        .lean();
      if (!latest) return `${prefix}0001`;
      const num = parseInt(latest.complaintId.split('-')[2] || '0', 10);
      return `${prefix}${String(num + 1).padStart(4, '0')}`;
    }
    const matching = memoryStore.complaints
      .filter((c) => c.complaintId.startsWith(prefix))
      .map((c) => parseInt(c.complaintId.split('-')[2] || '0', 10));
    const maxNum = matching.length ? Math.max(...matching) : 0;
    return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
  },

  async createComplaint(payload) {
    if (isMongoConnected()) {
      const created = await Complaint.create(payload);
      return Complaint.findById(created._id)
        .populate('citizenId', 'name email mobile village ward')
        .populate('assignedDepartment', 'name code contactPhone')
        .populate('assignedOfficer', 'name designation mobile')
        .lean();
    }
    const now = new Date().toISOString();
    const doc = {
      _id: genId(),
      ...payload,
      submittedAt: payload.submittedAt || now,
      createdAt: now,
      updatedAt: now
    };
    memoryStore.complaints.unshift(doc);
    saveDemoStore();
    return hydrateComplaint(doc);
  },

  async getComplaints(filter = {}) {
    if (isMongoConnected()) {
      const query = {};
      if (filter.citizenId) query.citizenId = filter.citizenId;
      if (filter.status && filter.status !== 'All') query.status = filter.status;
      if (filter.category && filter.category !== 'All') query.category = filter.category;
      if (filter.village && filter.village !== 'All') query.village = filter.village;
      if (filter.ward && filter.ward !== 'All') query.ward = filter.ward;
      if (filter.priority && filter.priority !== 'All') query.priority = filter.priority;
      if (filter.search) {
        const rx = new RegExp(filter.search, 'i');
        query.$or = [{ complaintId: rx }, { title: rx }, { locationText: rx }, { village: rx }];
      }
      if (filter.startDate || filter.endDate) {
        query.submittedAt = {};
        if (filter.startDate) query.submittedAt.$gte = new Date(filter.startDate);
        if (filter.endDate) query.submittedAt.$lte = new Date(filter.endDate);
      }
      if (filter.overdue === 'true' || filter.overdue === true) {
        query.status = { $nin: ['Resolved', 'Rejected'] };
        query.expectedResolutionDate = { $lt: new Date(), $ne: null };
      }
      return Complaint.find(query)
        .populate('citizenId', 'name email mobile village ward')
        .populate('assignedDepartment', 'name code contactPhone')
        .populate('assignedOfficer', 'name designation mobile')
        .sort({ submittedAt: -1 })
        .lean();
    }

    let list = memoryStore.complaints.map(hydrateComplaint);
    if (filter.citizenId) {
      list = list.filter((c) => (c.citizenId?._id || c.citizenId) === String(filter.citizenId));
    }
    if (filter.status && filter.status !== 'All') list = list.filter((c) => c.status === filter.status);
    if (filter.category && filter.category !== 'All') list = list.filter((c) => c.category === filter.category);
    if (filter.village && filter.village !== 'All') list = list.filter((c) => c.village === filter.village);
    if (filter.ward && filter.ward !== 'All') list = list.filter((c) => c.ward === filter.ward);
    if (filter.priority && filter.priority !== 'All') list = list.filter((c) => c.priority === filter.priority);
    if (filter.search) {
      const q = filter.search.toLowerCase();
      list = list.filter(
        (c) =>
          c.complaintId.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.locationText.toLowerCase().includes(q) ||
          c.village.toLowerCase().includes(q)
      );
    }
    if (filter.startDate) {
      const start = new Date(filter.startDate);
      list = list.filter((c) => new Date(c.submittedAt) >= start);
    }
    if (filter.endDate) {
      const end = new Date(filter.endDate);
      end.setHours(23, 59, 59, 999);
      list = list.filter((c) => new Date(c.submittedAt) <= end);
    }
    if (filter.overdue === 'true' || filter.overdue === true) {
      const nowTime = Date.now();
      list = list.filter(
        (c) =>
          !['Resolved', 'Rejected'].includes(c.status) &&
          c.expectedResolutionDate &&
          new Date(c.expectedResolutionDate).getTime() < nowTime
      );
    }
    return list.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
  },

  async findComplaintByIdOrCode(idOrCode) {
    const val = String(idOrCode).trim();
    if (isMongoConnected()) {
      const isObjectId = /^[a-f\d]{24}$/i.test(val);
      const query = isObjectId ? { $or: [{ _id: val }, { complaintId: val.toUpperCase() }] } : { complaintId: val.toUpperCase() };
      return Complaint.findOne(query)
        .populate('citizenId', 'name email mobile village ward')
        .populate('assignedDepartment', 'name code contactPhone')
        .populate('assignedOfficer', 'name designation mobile')
        .lean();
    }
    const found = memoryStore.complaints.find(
      (c) => c._id === val || c.complaintId.toUpperCase() === val.toUpperCase()
    );
    return hydrateComplaint(found);
  },

  async updateComplaint(id, updates) {
    if (isMongoConnected()) {
      return Complaint.findByIdAndUpdate(id, updates, { new: true, runValidators: true })
        .populate('citizenId', 'name email mobile village ward')
        .populate('assignedDepartment', 'name code contactPhone')
        .populate('assignedOfficer', 'name designation mobile')
        .lean();
    }
    const idx = memoryStore.complaints.findIndex((c) => c._id === String(id));
    if (idx === -1) return null;
    memoryStore.complaints[idx] = {
      ...memoryStore.complaints[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    saveDemoStore();
    return hydrateComplaint(memoryStore.complaints[idx]);
  },

  async getDepartments() {
    if (isMongoConnected()) return Department.find().sort({ name: 1 }).lean();
    return [...memoryStore.departments].sort((a, b) => a.name.localeCompare(b.name));
  },

  async createDepartment(payload) {
    if (isMongoConnected()) {
      const d = await Department.create(payload);
      return d.toObject();
    }
    const now = new Date().toISOString();
    const doc = { _id: genId(), isActive: true, slaDays: 5, categories: [], ...payload, createdAt: now, updatedAt: now };
    memoryStore.departments.push(doc);
    saveDemoStore();
    return doc;
  },

  async updateDepartment(id, updates) {
    if (isMongoConnected()) return Department.findByIdAndUpdate(id, updates, { new: true }).lean();
    const idx = memoryStore.departments.findIndex((d) => d._id === String(id));
    if (idx === -1) return null;
    memoryStore.departments[idx] = { ...memoryStore.departments[idx], ...updates, updatedAt: new Date().toISOString() };
    saveDemoStore();
    return memoryStore.departments[idx];
  },

  async getOfficers() {
    if (isMongoConnected()) return Officer.find().populate('department', 'name code').sort({ name: 1 }).lean();
    return memoryStore.officers
      .map((o) => ({
        ...o,
        department: memoryStore.departments.find((d) => d._id === o.department) || null
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async createOfficer(payload) {
    if (isMongoConnected()) {
      const o = await Officer.create(payload);
      return Officer.findById(o._id).populate('department', 'name code').lean();
    }
    const now = new Date().toISOString();
    const doc = { _id: genId(), isActive: true, assignedWards: [], ...payload, createdAt: now, updatedAt: now };
    memoryStore.officers.push(doc);
    saveDemoStore();
    return {
      ...doc,
      department: memoryStore.departments.find((d) => d._id === doc.department) || null
    };
  },

  async updateOfficer(id, updates) {
    if (isMongoConnected()) {
      return Officer.findByIdAndUpdate(id, updates, { new: true }).populate('department', 'name code').lean();
    }
    const idx = memoryStore.officers.findIndex((o) => o._id === String(id));
    if (idx === -1) return null;
    memoryStore.officers[idx] = { ...memoryStore.officers[idx], ...updates, updatedAt: new Date().toISOString() };
    saveDemoStore();
    const o = memoryStore.officers[idx];
    return { ...o, department: memoryStore.departments.find((d) => d._id === o.department) || null };
  },

  async getCategories() {
    if (isMongoConnected()) return Category.find().sort({ name: 1 }).lean();
    return [...memoryStore.categories];
  },

  async createCategory(payload) {
    if (isMongoConnected()) {
      const c = await Category.create(payload);
      return c.toObject();
    }
    const now = new Date().toISOString();
    const doc = { _id: genId(), isActive: true, icon: 'FileText', ...payload, createdAt: now, updatedAt: now };
    memoryStore.categories.push(doc);
    saveDemoStore();
    return doc;
  },

  async updateCategory(id, updates) {
    if (isMongoConnected()) return Category.findByIdAndUpdate(id, updates, { new: true }).lean();
    const idx = memoryStore.categories.findIndex((c) => c._id === String(id));
    if (idx === -1) return null;
    memoryStore.categories[idx] = { ...memoryStore.categories[idx], ...updates, updatedAt: new Date().toISOString() };
    saveDemoStore();
    return memoryStore.categories[idx];
  },

  async createNotification(payload) {
    if (isMongoConnected()) {
      const n = await Notification.create(payload);
      return n.toObject();
    }
    const now = new Date().toISOString();
    const doc = { _id: genId(), isRead: false, ...payload, createdAt: now, updatedAt: now };
    memoryStore.notifications.unshift(doc);
    saveDemoStore();
    return doc;
  },

  async getNotificationsByUser(userId) {
    if (isMongoConnected()) {
      return Notification.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();
    }
    return memoryStore.notifications
      .filter((n) => n.userId === String(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 50);
  },

  async markNotificationRead(id, userId) {
    if (isMongoConnected()) {
      return Notification.findOneAndUpdate({ _id: id, userId }, { isRead: true }, { new: true }).lean();
    }
    const idx = memoryStore.notifications.findIndex((n) => n._id === String(id) && n.userId === String(userId));
    if (idx === -1) return null;
    memoryStore.notifications[idx].isRead = true;
    saveDemoStore();
    return memoryStore.notifications[idx];
  },

  async markAllNotificationsRead(userId) {
    if (isMongoConnected()) {
      await Notification.updateMany({ userId, isRead: false }, { isRead: true });
      return true;
    }
    memoryStore.notifications.forEach((n) => {
      if (n.userId === String(userId)) n.isRead = true;
    });
    saveDemoStore();
    return true;
  },

  async getAdminUsers() {
    if (isMongoConnected()) return User.find({ role: 'admin' }).lean();
    return memoryStore.users.filter((u) => u.role === 'admin').map(sanitizeUser);
  },

  async getStaffAndAdminUsers() {
    if (isMongoConnected()) return User.find({ role: { $in: ['admin', 'staff'] } }).lean();
    return memoryStore.users.filter((u) => ['admin', 'staff'].includes(u.role)).map(sanitizeUser);
  }
};

module.exports = { dataService, seedIfEmpty };
