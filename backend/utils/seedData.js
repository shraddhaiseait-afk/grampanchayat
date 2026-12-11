const bcrypt = require('bcryptjs');

const VILLAGES = [
  'Kallur Gram Panchayat',
  'Hosahalli',
  'Mallasandra',
  'Devapura',
  'Byrapura',
  'Nallur'
];

const WARDS = ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5', 'Ward 6'];

const DEFAULT_CATEGORIES = [
  { name: 'Water Supply', nameKn: 'ನೀರು ಸರಬರಾಜು', icon: 'Droplets', description: 'Drinking water, pipeline leaks, borewells, and overhead tank issues', defaultDepartmentCode: 'WATER', isActive: true },
  { name: 'Roads and Potholes', nameKn: 'ರಸ್ತೆಗಳು ಮತ್ತು ಗುಂಡಿಗಳು', icon: 'Construction', description: 'Damaged roads, potholes, culverts, and rural road repairs', defaultDepartmentCode: 'ROADS', isActive: true },
  { name: 'Street Lights', nameKn: 'ಬೀದಿ ದೀಪಗಳು', icon: 'Lightbulb', description: 'Non-functional street lights, dark stretches, and solar lamps', defaultDepartmentCode: 'ELEC', isActive: true },
  { name: 'Garbage and Sanitation', nameKn: 'ಕಸ ಮತ್ತು ನೈರ್ಮಲ್ಯ', icon: 'Trash2', description: 'Waste collection, sweeping, public toilets, and cleanliness', defaultDepartmentCode: 'SANI', isActive: true },
  { name: 'Drainage', nameKn: 'ಒಳಚರಂಡಿ', icon: 'Waves', description: 'Blocked drains, sewage overflow, and stormwater stagnation', defaultDepartmentCode: 'DRAIN', isActive: true },
  { name: 'Electricity', nameKn: 'ವಿದ್ಯುತ್', icon: 'Zap', description: 'Transformers, low voltage, snapped wires, and power outages', defaultDepartmentCode: 'ELEC', isActive: true },
  { name: 'Public Health', nameKn: 'ಸಾರ್ವಜನಿಕ ಆರೋಗ್ಯ', icon: 'HeartPulse', description: 'Fogging, PHC facilities, stagnant water mosquito control', defaultDepartmentCode: 'HEALTH', isActive: true },
  { name: 'Government Services', nameKn: 'ಸರ್ಕಾರಿ ಸೇವೆಗಳು', icon: 'Landmark', description: 'Certificates, pensions, e-Swathu, MGNREGA, and ration card help', defaultDepartmentCode: 'ADMIN', isActive: true },
  { name: 'Other', nameKn: 'ಇತರೆ', icon: 'FileText', description: 'Schools, anganwadis, trees, public parks, and miscellaneous civic issues', defaultDepartmentCode: 'ADMIN', isActive: true }
];

const DEFAULT_DEPARTMENTS = [
  {
    name: 'Rural Water Supply & Sanitation Dept',
    code: 'WATER',
    description: 'Manages village drinking water pipelines, borewells, and overhead tanks.',
    categories: ['Water Supply'],
    headOfficerName: 'Sri Basavaraj Gowda',
    contactEmail: 'water@gramconnect.in',
    contactPhone: '9845011001',
    slaDays: 3,
    isActive: true
  },
  {
    name: 'Public Works & Rural Roads Dept',
    code: 'ROADS',
    description: 'Handles village road maintenance, pothole patching, and culverts.',
    categories: ['Roads and Potholes'],
    headOfficerName: 'Smt. Kavitha Hegde',
    contactEmail: 'roads@gramconnect.in',
    contactPhone: '9845011002',
    slaDays: 7,
    isActive: true
  },
  {
    name: 'Rural Electrical & Street Lighting Dept',
    code: 'ELEC',
    description: 'Maintains street lights, LED poles, and coordinates with ESCOM for power lines.',
    categories: ['Street Lights', 'Electricity'],
    headOfficerName: 'Sri Manjunath Naik',
    contactEmail: 'electricity@gramconnect.in',
    contactPhone: '9845011003',
    slaDays: 2,
    isActive: true
  },
  {
    name: 'Solid Waste & Village Hygiene Dept',
    code: 'SANI',
    description: 'Daily door-to-door garbage collection, Swachh Bharat unit, and sanitation.',
    categories: ['Garbage and Sanitation'],
    headOfficerName: 'Smt. Lakshmi Devi',
    contactEmail: 'sanitation@gramconnect.in',
    contactPhone: '9845011004',
    slaDays: 2,
    isActive: true
  },
  {
    name: 'Drainage & Stormwater Engineering Dept',
    code: 'DRAIN',
    description: 'Desilting of open drains, manhole repairs, and flood prevention.',
    categories: ['Drainage'],
    headOfficerName: 'Sri Praveen Kulkarni',
    contactEmail: 'drainage@gramconnect.in',
    contactPhone: '9845011005',
    slaDays: 4,
    isActive: true
  },
  {
    name: 'Primary Health & Civic Administration',
    code: 'HEALTH',
    description: 'Public health drives, fogging, PHC support, and Gram Panchayat civic certificates.',
    categories: ['Public Health', 'Government Services', 'Other'],
    headOfficerName: 'Dr. Ananya Rao',
    contactEmail: 'health.civic@gramconnect.in',
    contactPhone: '9845011006',
    slaDays: 5,
    isActive: true
  },
  {
    name: 'Gram Panchayat Revenue & e-Governance',
    code: 'ADMIN',
    description: 'e-Swathu, birth/death certificates, pension grievances, and public asset care.',
    categories: ['Government Services', 'Other'],
    headOfficerName: 'Sri Venugopal Sharma (PDO)',
    contactEmail: 'pdo@gramconnect.in',
    contactPhone: '9845011007',
    slaDays: 5,
    isActive: true
  }
];

async function generateSeedBundle() {
  const citizenHash = await bcrypt.hash('Citizen@123', 10);
  const staffHash = await bcrypt.hash('Staff@123', 10);
  const adminHash = await bcrypt.hash('Admin@123', 10);

  const users = [
    {
      name: 'Ramesh Patil',
      email: 'ramesh.patil@gramconnect.in',
      mobile: '9876543210',
      village: 'Kallur Gram Panchayat',
      ward: 'Ward 2',
      password: citizenHash,
      role: 'citizen',
      isMobileVerified: true,
      isActive: true,
      preferredLanguage: 'en'
    },
    {
      name: 'Sunita Deshmukh',
      email: 'sunita.d@gramconnect.in',
      mobile: '9876543211',
      village: 'Hosahalli',
      ward: 'Ward 1',
      password: citizenHash,
      role: 'citizen',
      isMobileVerified: true,
      isActive: true,
      preferredLanguage: 'kn'
    },
    {
      name: 'Mahesh Kumar',
      email: 'mahesh.k@gramconnect.in',
      mobile: '9876543212',
      village: 'Mallasandra',
      ward: 'Ward 3',
      password: citizenHash,
      role: 'citizen',
      isMobileVerified: true,
      isActive: true,
      preferredLanguage: 'en'
    },
    {
      name: 'Geethaamma S',
      email: 'geetha.s@gramconnect.in',
      mobile: '9876543213',
      village: 'Devapura',
      ward: 'Ward 4',
      password: citizenHash,
      role: 'citizen',
      isMobileVerified: true,
      isActive: true,
      preferredLanguage: 'kn'
    },
    {
      name: 'Panchayat Development Officer (Admin)',
      email: 'admin@gramconnect.in',
      mobile: '9900112233',
      village: 'Kallur Gram Panchayat',
      ward: 'Ward 1',
      password: adminHash,
      role: 'admin',
      isMobileVerified: true,
      isActive: true,
      preferredLanguage: 'en'
    },
    {
      name: 'Smt. Kavitha Hegde (Panchayat Staff)',
      email: 'staff@gramconnect.in',
      mobile: '9880011223',
      village: 'Kallur Gram Panchayat',
      ward: 'Ward 2',
      password: staffHash,
      role: 'staff',
      isMobileVerified: true,
      isActive: true,
      preferredLanguage: 'en'
    }
  ];

  const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);
  const daysAhead = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);

  const sampleComplaints = [
    {
      complaintId: 'GPC-2026-0001',
      citizenIndex: 0,
      title: 'Main drinking water pipeline burst near Hanuman Temple',
      description: 'The 4-inch PVC drinking water supply line near Hanuman Temple cross has burst since early morning, wasting thousands of liters of water and flooding the lane.',
      category: 'Water Supply',
      village: 'Kallur Gram Panchayat',
      ward: 'Ward 2',
      locationText: 'Hanuman Temple Cross, Main Bazaar Road',
      coordinates: { lat: 13.2952, lng: 77.5371 },
      priority: 'Emergency',
      suggestedPriority: 'Emergency',
      status: 'Resolved',
      deptCode: 'WATER',
      officerIndex: 0,
      isAnonymous: false,
      submittedAt: daysAgo(18),
      expectedResolutionDate: daysAgo(15),
      resolvedAt: daysAgo(16),
      resolutionRemarks: 'Damaged 4-inch joint replaced with heavy-duty HDPE coupler. Pressure tested and water supply restored.',
      citizenFeedback: { rating: 5, comment: 'Very fast response by the Panchayat water team within 48 hours!', submittedAt: daysAgo(15) },
      history: [
        { status: 'Submitted', remark: 'Complaint registered by citizen via GramConnect portal.', updatedByName: 'Ramesh Patil', updatedByRole: 'citizen', timestamp: daysAgo(18) },
        { status: 'Verified', remark: 'Verified with Ward 2 waterman.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(18) },
        { status: 'Assigned', remark: 'Assigned to Rural Water Supply Dept.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(17) },
        { status: 'In Progress', remark: 'Repair crew excavated joint and replacing pipe.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(17) },
        { status: 'Resolved', remark: 'Pipeline repaired and normal supply resumed.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(16) }
      ]
    },
    {
      complaintId: 'GPC-2026-0002',
      citizenIndex: 1,
      title: 'Deep potholes on Government High School approach road',
      description: 'Multiple large potholes have formed after recent rains right in front of the Government High School gate, making it dangerous for school children and two-wheelers.',
      category: 'Roads and Potholes',
      village: 'Hosahalli',
      ward: 'Ward 1',
      locationText: 'Govt High School Gate, Hosahalli Main Road',
      coordinates: { lat: 13.3014, lng: 77.5422 },
      priority: 'High',
      suggestedPriority: 'High',
      status: 'In Progress',
      deptCode: 'ROADS',
      officerIndex: 1,
      isAnonymous: false,
      submittedAt: daysAgo(9),
      expectedResolutionDate: daysAhead(2),
      resolutionRemarks: 'Gravel compaction completed; bitumen cold-mix patching scheduled tomorrow.',
      history: [
        { status: 'Submitted', remark: 'Complaint registered with location pin.', updatedByName: 'Sunita Deshmukh', updatedByRole: 'citizen', timestamp: daysAgo(9) },
        { status: 'Verified', remark: 'Site inspected by ward supervisor.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(8) },
        { status: 'Assigned', remark: 'Assigned to Public Works & Rural Roads Dept.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(7) },
        { status: 'In Progress', remark: 'Aggregate filling started on school stretch.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(4) }
      ]
    },
    {
      complaintId: 'GPC-2026-0003',
      citizenIndex: 0,
      title: '6 LED street lights not working on Bus Stand Lane',
      description: 'All 6 pole-mounted LED street lights from the bus shelter to the milk dairy have been off for 5 nights, creating complete darkness for evening commuters.',
      category: 'Street Lights',
      village: 'Kallur Gram Panchayat',
      ward: 'Ward 2',
      locationText: 'Bus Stand to Milk Dairy Stretch',
      coordinates: { lat: 13.2918, lng: 77.5398 },
      priority: 'High',
      suggestedPriority: 'High',
      status: 'Assigned',
      deptCode: 'ELEC',
      officerIndex: 2,
      isAnonymous: false,
      submittedAt: daysAgo(5),
      expectedResolutionDate: daysAgo(1),
      resolutionRemarks: 'Timer relay switch fault identified; electrician team dispatched.',
      history: [
        { status: 'Submitted', remark: 'Submitted via mobile.', updatedByName: 'Ramesh Patil', updatedByRole: 'citizen', timestamp: daysAgo(5) },
        { status: 'Verified', remark: 'Confirmed feeder timer failure.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(4) },
        { status: 'Assigned', remark: 'Assigned to Rural Electrical Dept (Sri Kiran Kumar).', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(3) }
      ]
    },
    {
      complaintId: 'GPC-2026-0004',
      citizenIndex: 2,
      title: 'Overflowing garbage collection bin behind Weekly Market',
      description: 'Waste has not been cleared from the community bin behind the Thursday Santhe market for 4 days. Stray cattle are scattering plastic and organic waste.',
      category: 'Garbage and Sanitation',
      village: 'Mallasandra',
      ward: 'Ward 3',
      locationText: 'Behind Weekly Market Yard, Mallasandra',
      coordinates: { lat: 13.2875, lng: 77.5342 },
      priority: 'High',
      suggestedPriority: 'High',
      status: 'Resolved',
      deptCode: 'SANI',
      officerIndex: 3,
      isAnonymous: false,
      submittedAt: daysAgo(14),
      expectedResolutionDate: daysAgo(12),
      resolvedAt: daysAgo(13),
      resolutionRemarks: 'Swachh tractor cleared accumulated waste, bleached surrounding area, and restored daily pickup.',
      citizenFeedback: { rating: 4, comment: 'Cleaned promptly. Please ensure regular Thursday evening pickup.', submittedAt: daysAgo(12) },
      history: [
        { status: 'Submitted', remark: 'Complaint submitted.', updatedByName: 'Mahesh Kumar', updatedByRole: 'citizen', timestamp: daysAgo(14) },
        { status: 'Verified', remark: 'Verified by sanitary inspector.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(14) },
        { status: 'Assigned', remark: 'Assigned to Solid Waste Dept.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(13) },
        { status: 'In Progress', remark: 'Tractor and 4 sanitation workers on site.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(13) },
        { status: 'Resolved', remark: 'Area cleared and disinfected.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(13) }
      ]
    },
    {
      complaintId: 'GPC-2026-0005',
      citizenIndex: 3,
      title: 'Blocked roadside drainage causing sewage stagnation',
      description: 'Silt and plastic debris have completely choked the stone drain near the Ambedkar Colony entrance. Dirty water is overflowing onto the road.',
      category: 'Drainage',
      village: 'Devapura',
      ward: 'Ward 4',
      locationText: 'Ambedkar Colony Main Entrance',
      coordinates: { lat: 13.2981, lng: 77.5478 },
      priority: 'High',
      suggestedPriority: 'High',
      status: 'Verified',
      deptCode: 'DRAIN',
      officerIndex: 4,
      isAnonymous: false,
      submittedAt: daysAgo(3),
      expectedResolutionDate: daysAgo(1),
      resolutionRemarks: 'Verified by ward engineer. JCB desilting roster updated.',
      history: [
        { status: 'Submitted', remark: 'Complaint registered.', updatedByName: 'Geethaamma S', updatedByRole: 'citizen', timestamp: daysAgo(3) },
        { status: 'Verified', remark: 'Drainage blockage verified during morning round.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(2) }
      ]
    },
    {
      complaintId: 'GPC-2026-0006',
      citizenIndex: 0,
      title: 'Low-hanging live electricity wire near Anganwadi tree',
      description: 'A heavy tamarind branch bent the overhead LT service wire near Anganwadi Center #2. Sparks were noticed during evening wind—very dangerous for toddlers.',
      category: 'Electricity',
      village: 'Kallur Gram Panchayat',
      ward: 'Ward 2',
      locationText: 'Anganwadi Center #2, East Street',
      coordinates: { lat: 13.2939, lng: 77.5415 },
      priority: 'Emergency',
      suggestedPriority: 'Emergency',
      status: 'In Progress',
      deptCode: 'ELEC',
      officerIndex: 2,
      isAnonymous: false,
      submittedAt: daysAgo(1),
      expectedResolutionDate: daysAhead(1),
      resolutionRemarks: 'Power isolated temporarily; tree trimming and spacer installation underway with ESCOM lineman.',
      history: [
        { status: 'Submitted', remark: 'Emergency electrical hazard reported.', updatedByName: 'Ramesh Patil', updatedByRole: 'citizen', timestamp: daysAgo(1) },
        { status: 'Verified', remark: 'Marked Emergency after photo inspection.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(1) },
        { status: 'Assigned', remark: 'Dispatched Electrical Dept + BESCOM coordination.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(1) },
        { status: 'In Progress', remark: 'Lineman team on site trimming branch and tightening span.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(0) }
      ]
    },
    {
      complaintId: 'GPC-2026-0007',
      citizenIndex: 1,
      title: 'Request for mosquito fogging near Lake Bund ward',
      description: 'Severe mosquito breeding after monsoon puddles near the Lake Bund area. Two suspected dengue cases reported in nearby households.',
      category: 'Public Health',
      village: 'Hosahalli',
      ward: 'Ward 5',
      locationText: 'Lake Bund Road, Ward 5',
      coordinates: { lat: 13.3045, lng: 77.5356 },
      priority: 'High',
      suggestedPriority: 'High',
      status: 'Resolved',
      deptCode: 'HEALTH',
      officerIndex: 5,
      isAnonymous: false,
      submittedAt: daysAgo(25),
      expectedResolutionDate: daysAgo(22),
      resolvedAt: daysAgo(23),
      resolutionRemarks: 'Thermal fogging conducted across all 4 lanes of Ward 5 and larvicide sprayed in stagnant pools.',
      citizenFeedback: { rating: 5, comment: 'Health workers arrived next evening and covered every lane.', submittedAt: daysAgo(22) },
      history: [
        { status: 'Submitted', remark: 'Health grievance logged.', updatedByName: 'Sunita Deshmukh', updatedByRole: 'citizen', timestamp: daysAgo(25) },
        { status: 'Verified', remark: 'Prioritized with PHC Medical Officer.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(24) },
        { status: 'Assigned', remark: 'Assigned to Primary Health Dept.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(24) },
        { status: 'Resolved', remark: 'Fogging and larvicide drive completed.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(23) }
      ]
    },
    {
      complaintId: 'GPC-2026-0008',
      citizenIndex: 2,
      title: 'Delay in e-Swathu Form 9/11A property extract issuance',
      description: 'Applied for e-Swathu Form 9 & 11A three weeks ago with all tax receipts attached, but digital signature approval is still pending.',
      category: 'Government Services',
      village: 'Mallasandra',
      ward: 'Ward 3',
      locationText: 'Gram Panchayat Bapuji Seva Kendra',
      coordinates: { lat: 13.2899, lng: 77.5364 },
      priority: 'Medium',
      suggestedPriority: 'Medium',
      status: 'Submitted',
      deptCode: 'ADMIN',
      officerIndex: null,
      isAnonymous: false,
      submittedAt: daysAgo(2),
      expectedResolutionDate: daysAhead(4),
      resolutionRemarks: '',
      history: [
        { status: 'Submitted', remark: 'Submitted online by citizen.', updatedByName: 'Mahesh Kumar', updatedByRole: 'citizen', timestamp: daysAgo(2) }
      ]
    },
    {
      complaintId: 'GPC-2026-0009',
      citizenIndex: 3,
      title: 'Handpump near Kurubara Street needs cylinder washer replacement',
      description: 'The community borewell handpump requires 20+ strokes before water comes out. Washer and rod check needed.',
      category: 'Water Supply',
      village: 'Devapura',
      ward: 'Ward 4',
      locationText: 'Kurubara Street Corner',
      coordinates: { lat: 13.2965, lng: 77.5451 },
      priority: 'Medium',
      suggestedPriority: 'Medium',
      status: 'Reopened',
      deptCode: 'WATER',
      officerIndex: 0,
      isAnonymous: false,
      submittedAt: daysAgo(21),
      expectedResolutionDate: daysAhead(2),
      resolutionRemarks: 'Reopened by citizen: Pump worked for 2 days then lost suction again; full cylinder assembly inspection ordered.',
      history: [
        { status: 'Submitted', remark: 'Reported handpump issue.', updatedByName: 'Geethaamma S', updatedByRole: 'citizen', timestamp: daysAgo(21) },
        { status: 'Assigned', remark: 'Assigned to Water Dept mechanic.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(20) },
        { status: 'Resolved', remark: 'Replaced top washer.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(15) },
        { status: 'Reopened', remark: 'Citizen reopened: Suction failed again after 48 hours.', updatedByName: 'Geethaamma S', updatedByRole: 'citizen', timestamp: daysAgo(2) }
      ]
    },
    {
      complaintId: 'GPC-2026-0010',
      citizenIndex: 0,
      title: 'Broken concrete slab on Panchayat Library compound wall',
      description: 'Two precast concrete panels on the west side of the village digital library have fallen, posing a safety issue.',
      category: 'Other',
      village: 'Kallur Gram Panchayat',
      ward: 'Ward 1',
      locationText: 'Village Digital Library, Panchayat Complex',
      coordinates: { lat: 13.2925, lng: 77.5382 },
      priority: 'Medium',
      suggestedPriority: 'Medium',
      status: 'Resolved',
      deptCode: 'ROADS',
      officerIndex: 1,
      isAnonymous: true,
      submittedAt: daysAgo(34),
      expectedResolutionDate: daysAgo(28),
      resolvedAt: daysAgo(29),
      resolutionRemarks: 'New reinforced compound panels installed and painted.',
      citizenFeedback: { rating: 5, comment: 'Library wall looks neat and safe now.', submittedAt: daysAgo(28) },
      history: [
        { status: 'Submitted', remark: 'Submitted anonymously.', updatedByName: 'Anonymous Citizen', updatedByRole: 'citizen', timestamp: daysAgo(34) },
        { status: 'Verified', remark: 'Verified at Panchayat complex.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(33) },
        { status: 'Resolved', remark: 'Panels replaced.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(29) }
      ]
    },
    {
      complaintId: 'GPC-2026-0011',
      citizenIndex: 2,
      title: 'Request for speed breaker on private agricultural plot road',
      description: 'Requesting concrete speed breaker inside private farm layout approach lane.',
      category: 'Roads and Potholes',
      village: 'Byrapura',
      ward: 'Ward 6',
      locationText: 'Survey No 42 Private Layout',
      coordinates: { lat: 13.2842, lng: 77.5491 },
      priority: 'Low',
      suggestedPriority: 'Low',
      status: 'Rejected',
      deptCode: 'ROADS',
      officerIndex: 1,
      isAnonymous: false,
      submittedAt: daysAgo(12),
      expectedResolutionDate: null,
      resolutionRemarks: 'Rejected: Location falls inside unhanded private layout road outside Gram Panchayat public road jurisdiction.',
      history: [
        { status: 'Submitted', remark: 'Complaint submitted.', updatedByName: 'Mahesh Kumar', updatedByRole: 'citizen', timestamp: daysAgo(12) },
        { status: 'Verified', remark: 'Checked Gram Panchayat road asset register.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(11) },
        { status: 'Rejected', remark: 'Outside Panchayat public road jurisdiction; advised to contact layout association.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(10) }
      ]
    },
    {
      complaintId: 'GPC-2026-0012',
      citizenIndex: 1,
      title: 'Overhead water tank chlorination overdue in Hosahalli',
      description: 'Residents noticed mild turbidity in morning tap water from the 50,000L overhead tank. Needs immediate cleaning and chlorination.',
      category: 'Water Supply',
      village: 'Hosahalli',
      ward: 'Ward 2',
      locationText: 'Hosahalli Main Overhead Tank',
      coordinates: { lat: 13.3029, lng: 77.5405 },
      priority: 'High',
      suggestedPriority: 'High',
      status: 'Resolved',
      deptCode: 'WATER',
      officerIndex: 0,
      isAnonymous: false,
      submittedAt: daysAgo(40),
      expectedResolutionDate: daysAgo(37),
      resolvedAt: daysAgo(38),
      resolutionRemarks: 'Overhead tank drained, scrubbed, and chlorinated. Water quality test passed.',
      citizenFeedback: { rating: 5, comment: 'Water is crystal clear now!', submittedAt: daysAgo(37) },
      history: [
        { status: 'Submitted', remark: 'Complaint filed.', updatedByName: 'Sunita Deshmukh', updatedByRole: 'citizen', timestamp: daysAgo(40) },
        { status: 'Assigned', remark: 'Assigned to Water Supply Dept.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(39) },
        { status: 'Resolved', remark: 'Tank cleaned and chlorinated.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(38) }
      ]
    },
    {
      complaintId: 'GPC-2026-0013',
      citizenIndex: 3,
      title: 'Missing manhole cover near Dairy Circle culvert',
      description: 'The iron grating over the stormwater manhole near Dairy Circle has been broken by a heavy tractor, leaving a dangerous open pit.',
      category: 'Drainage',
      village: 'Nallur',
      ward: 'Ward 5',
      locationText: 'Dairy Circle Culvert, Nallur',
      coordinates: { lat: 13.2861, lng: 77.5439 },
      priority: 'Emergency',
      suggestedPriority: 'Emergency',
      status: 'Assigned',
      deptCode: 'DRAIN',
      officerIndex: 4,
      isAnonymous: false,
      submittedAt: daysAgo(2),
      expectedResolutionDate: daysAhead(1),
      resolutionRemarks: 'Temporary warning barricade placed; precast RCC slab cover ordered.',
      history: [
        { status: 'Submitted', remark: 'Open manhole hazard reported.', updatedByName: 'Geethaamma S', updatedByRole: 'citizen', timestamp: daysAgo(2) },
        { status: 'Verified', remark: 'Barricade placed immediately.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(2) },
        { status: 'Assigned', remark: 'Assigned to Drainage Engineering Dept.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(1) }
      ]
    },
    {
      complaintId: 'GPC-2026-0014',
      citizenIndex: 0,
      title: 'Public toilet tap and door latch broken near Bus Shelter',
      description: 'Women\'s section door latch and washbasin tap at the Swachh Bharat community toilet need replacement.',
      category: 'Garbage and Sanitation',
      village: 'Kallur Gram Panchayat',
      ward: 'Ward 1',
      locationText: 'Kallur Central Bus Shelter',
      coordinates: { lat: 13.2912, lng: 77.5376 },
      priority: 'Medium',
      suggestedPriority: 'Medium',
      status: 'Resolved',
      deptCode: 'SANI',
      officerIndex: 3,
      isAnonymous: true,
      submittedAt: daysAgo(52),
      expectedResolutionDate: daysAgo(49),
      resolvedAt: daysAgo(50),
      resolutionRemarks: 'Replaced brass tap and stainless steel tower bolt latch.',
      citizenFeedback: { rating: 4, comment: 'Fixed quickly.', submittedAt: daysAgo(49) },
      history: [
        { status: 'Submitted', remark: 'Submitted anonymously.', updatedByName: 'Anonymous Citizen', updatedByRole: 'citizen', timestamp: daysAgo(52) },
        { status: 'Resolved', remark: 'Plumbing and latch repairs completed.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(50) }
      ]
    },
    {
      complaintId: 'GPC-2026-0015',
      citizenIndex: 2,
      title: 'Solar street light battery stolen at Byrapura Cross',
      description: 'Two solar street lights at Byrapura junction stopped glowing; battery box appears tampered.',
      category: 'Street Lights',
      village: 'Byrapura',
      ward: 'Ward 6',
      locationText: 'Byrapura Main Cross',
      coordinates: { lat: 13.2832, lng: 77.5318 },
      priority: 'Medium',
      suggestedPriority: 'Medium',
      status: 'Submitted',
      deptCode: 'ELEC',
      officerIndex: null,
      isAnonymous: false,
      submittedAt: daysAgo(1),
      expectedResolutionDate: daysAhead(3),
      resolutionRemarks: '',
      history: [
        { status: 'Submitted', remark: 'Reported by citizen.', updatedByName: 'Mahesh Kumar', updatedByRole: 'citizen', timestamp: daysAgo(1) }
      ]
    },
    {
      complaintId: 'GPC-2026-0016',
      citizenIndex: 1,
      title: 'Widow pension verification camp requested for Ward 1 elders',
      description: 'Several senior citizens in Ward 1 need Aadhaar e-KYC biometric update for Sandhya Suraksha pension continuity.',
      category: 'Government Services',
      village: 'Hosahalli',
      ward: 'Ward 1',
      locationText: 'Hosahalli Community Hall',
      coordinates: { lat: 13.3001, lng: 77.5435 },
      priority: 'Medium',
      suggestedPriority: 'Medium',
      status: 'Resolved',
      deptCode: 'ADMIN',
      officerIndex: 6,
      isAnonymous: false,
      submittedAt: daysAgo(65),
      expectedResolutionDate: daysAgo(58),
      resolvedAt: daysAgo(60),
      resolutionRemarks: 'Special Bapuji Seva Kendra camp held at Hosahalli Community Hall; 24 senior citizens completed e-KYC.',
      citizenFeedback: { rating: 5, comment: 'Elders didn\'t have to travel to taluk office. Thank you!', submittedAt: daysAgo(59) },
      history: [
        { status: 'Submitted', remark: 'Camp requested.', updatedByName: 'Sunita Deshmukh', updatedByRole: 'citizen', timestamp: daysAgo(65) },
        { status: 'Assigned', remark: 'PDO approved camp schedule.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(63) },
        { status: 'Resolved', remark: 'Camp successfully conducted.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(60) }
      ]
    },
    {
      complaintId: 'GPC-2026-0017',
      citizenIndex: 0,
      title: 'Waterlogging near Paddy Godown after culvert blockage',
      description: 'Stormwater is pooling across the 100m stretch outside the cooperative paddy godown due to weed overgrowth in the side trench.',
      category: 'Drainage',
      village: 'Kallur Gram Panchayat',
      ward: 'Ward 3',
      locationText: 'Cooperative Society Paddy Godown Road',
      coordinates: { lat: 13.2904, lng: 77.5446 },
      priority: 'Medium',
      suggestedPriority: 'Medium',
      status: 'Resolved',
      deptCode: 'DRAIN',
      officerIndex: 4,
      isAnonymous: false,
      submittedAt: daysAgo(75),
      expectedResolutionDate: daysAgo(70),
      resolvedAt: daysAgo(71),
      resolutionRemarks: 'Trench cleared under MGNREGA desilting drive; smooth runoff restored.',
      citizenFeedback: { rating: 4, comment: 'Good drainage cleanup.', submittedAt: daysAgo(70) },
      history: [
        { status: 'Submitted', remark: 'Reported waterlogging.', updatedByName: 'Ramesh Patil', updatedByRole: 'citizen', timestamp: daysAgo(75) },
        { status: 'Resolved', remark: 'Side trench cleared.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(71) }
      ]
    },
    {
      complaintId: 'GPC-2026-0018',
      citizenIndex: 3,
      title: 'Voltage fluctuation damaging borewell motors in Ward 4',
      description: 'Severe low voltage between 6 PM and 10 PM in Devapura Ward 4 causing motor tripping and flickering lights.',
      category: 'Electricity',
      village: 'Devapura',
      ward: 'Ward 4',
      locationText: 'Devapura Transformer Point 2',
      coordinates: { lat: 13.2974, lng: 77.5469 },
      priority: 'High',
      suggestedPriority: 'High',
      status: 'In Progress',
      deptCode: 'ELEC',
      officerIndex: 2,
      isAnonymous: false,
      submittedAt: daysAgo(4),
      expectedResolutionDate: daysAhead(2),
      resolutionRemarks: 'Joint inspection done with ESCOM Junior Engineer; load balancing scheduled.',
      history: [
        { status: 'Submitted', remark: 'Complaint registered.', updatedByName: 'Geethaamma S', updatedByRole: 'citizen', timestamp: daysAgo(4) },
        { status: 'Verified', remark: 'Voltage reading logged at 165V.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(3) },
        { status: 'In Progress', remark: 'ESCOM phase balancing in progress.', updatedByName: 'Panchayat Development Officer (Admin)', updatedByRole: 'admin', timestamp: daysAgo(1) }
      ]
    }
  ];

  const officerTemplates = [
    { name: 'Sri Rajesh Gowda', designation: 'Water Supply Junior Engineer', email: 'rajesh.water@gramconnect.in', mobile: '9845120001', deptCode: 'WATER', assignedWards: ['Ward 1', 'Ward 2', 'Ward 3'] },
    { name: 'Smt. Deepa Kulkarni', designation: 'Rural Roads Overseer', email: 'deepa.roads@gramconnect.in', mobile: '9845120002', deptCode: 'ROADS', assignedWards: ['Ward 1', 'Ward 2', 'Ward 6'] },
    { name: 'Sri Kiran Kumar', designation: 'Electrical & Streetlight Technician', email: 'kiran.elec@gramconnect.in', mobile: '9845120003', deptCode: 'ELEC', assignedWards: ['Ward 1', 'Ward 2', 'Ward 4', 'Ward 6'] },
    { name: 'Smt. Suma Bai', designation: 'Sanitation Supervisor', email: 'suma.sani@gramconnect.in', mobile: '9845120004', deptCode: 'SANI', assignedWards: ['Ward 1', 'Ward 3', 'Ward 5'] },
    { name: 'Sri Santosh Reddy', designation: 'Drainage Works Inspector', email: 'santosh.drain@gramconnect.in', mobile: '9845120005', deptCode: 'DRAIN', assignedWards: ['Ward 3', 'Ward 4', 'Ward 5'] },
    { name: 'Dr. Naveen Shetty', designation: 'PHC Health Coordinator', email: 'naveen.health@gramconnect.in', mobile: '9845120006', deptCode: 'HEALTH', assignedWards: ['Ward 1', 'Ward 2', 'Ward 5'] },
    { name: 'Sri Venugopal Sharma', designation: 'Panchayat Secretary (e-Seva)', email: 'venu.admin@gramconnect.in', mobile: '9845120007', deptCode: 'ADMIN', assignedWards: ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4'] }
  ];

  return {
    VILLAGES,
    WARDS,
    DEFAULT_CATEGORIES,
    DEFAULT_DEPARTMENTS,
    users,
    officerTemplates,
    sampleComplaints
  };
}

module.exports = {
  VILLAGES,
  WARDS,
  DEFAULT_CATEGORIES,
  DEFAULT_DEPARTMENTS,
  generateSeedBundle
};
