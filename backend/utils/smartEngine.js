/**
 * Smart Complaint Engine
 * - Smart Complaint Categorization based on keyword matching
 * - Priority Detection based on urgency/hazard keywords
 * - Duplicate Complaint Detection across active complaints
 */

const CATEGORY_KEYWORDS = {
  'Water Supply': [
    'water', 'pipe', 'leakage', 'leak', 'borewell', 'tank', 'tap', 'drinking',
    'contaminated', 'dirty water', 'no water', 'supply', 'pump', 'overhead tank', 'handpump'
  ],
  'Roads and Potholes': [
    'road', 'pothole', 'tar', 'asphalt', 'broken road', 'mud', 'bridge', 'culvert',
    'footpath', 'speed breaker', 'highway', 'damaged road', 'crack', 'street'
  ],
  'Street Lights': [
    'street light', 'streetlight', 'lamp', 'bulb', 'led', 'pole', 'dark', 'night',
    'flickering', 'unlit', 'light not working', 'solar light'
  ],
  'Garbage and Sanitation': [
    'garbage', 'waste', 'trash', 'dustbin', 'clean', 'sanitation', 'sweeping',
    'dump', 'smell', 'stink', 'litter', 'plastic', 'compost', 'toilet', 'public toilet'
  ],
  'Drainage': [
    'drain', 'drainage', 'sewage', 'gutter', 'clogged', 'blocked drain', 'overflowing',
    'manhole', 'stagnant', 'mosquito', 'waterlogging', 'stormwater', 'nala'
  ],
  'Electricity': [
    'electricity', 'power', 'transformer', 'wire', 'cable', 'voltage', 'outage',
    'blackout', 'electric', 'spark', 'short circuit', 'pole', 'meter', 'shock'
  ],
  'Public Health': [
    'health', 'hospital', 'clinic', 'phc', 'dengue', 'malaria', 'fogging', 'medicine',
    'doctor', 'ambulance', 'disease', 'epidemic', 'stray dog', 'vaccination'
  ],
  'Government Services': [
    'ration', 'aadhaar', 'certificate', 'pension', 'birth certificate', 'death certificate',
    'khata', 'tax', 'panchayat office', 'e-swathu', 'mgnrega', 'job card', 'scheme', 'document'
  ],
  'Other': [
    'park', 'school', 'anganwadi', 'library', 'tree', 'encroachment', 'noise', 'other'
  ]
};

const PRIORITY_RULES = [
  {
    level: 'Emergency',
    keywords: [
      'emergency', 'urgent', 'life threatening', 'electric shock', 'live wire', 'spark',
      'fire', 'collapsed', 'accident', 'epidemic', 'contaminated drinking', 'hospital emergency',
      'flooding', 'danger to life', 'child fell', 'open manhole'
    ]
  },
  {
    level: 'High',
    keywords: [
      'dangerous', 'overflowing', 'broken', 'unsafe', 'no water', 'severe', 'blocked',
      'darkness', 'major leak', 'outage', 'blackout', 'dengue', 'burst pipe', 'huge pothole'
    ]
  },
  {
    level: 'Medium',
    keywords: [
      'not working', 'delayed', 'dirty', 'smell', 'damaged', 'irregular', 'flickering',
      'clogged', 'pile up', 'missing'
    ]
  }
];

function suggestCategory(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();
  let bestCategory = null;
  let bestScore = 0;
  let matchedKeywords = [];

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const matches = keywords.filter((kw) => text.includes(kw));
    if (matches.length > bestScore) {
      bestScore = matches.length;
      bestCategory = category;
      matchedKeywords = matches;
    }
  }

  return {
    suggestedCategory: bestCategory || 'Other',
    confidence: bestScore > 0 ? Math.min(95, 55 + bestScore * 12) : 30,
    matchedKeywords
  };
}

function suggestPriority(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase();

  for (const rule of PRIORITY_RULES) {
    const matches = rule.keywords.filter((kw) => text.includes(kw));
    if (matches.length > 0) {
      return {
        suggestedPriority: rule.level,
        matchedKeywords: matches,
        reason: `Detected urgency indicator(s): ${matches.join(', ')}`
      };
    }
  }

  return {
    suggestedPriority: 'Medium',
    matchedKeywords: [],
    reason: 'Standard civic issue priority'
  };
}

function tokenize(text = '') {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !['the', 'and', 'for', 'with', 'near', 'from', 'that', 'this', 'are', 'not'].includes(w))
  );
}

function calculateSimilarity(textA, textB) {
  const setA = tokenize(textA);
  const setB = tokenize(textB);
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const word of setA) {
    if (setB.has(word)) intersection++;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

function findPotentialDuplicates(input, existingComplaints = []) {
  const { title = '', description = '', category = '', village = '', ward = '' } = input;
  const inputText = `${title} ${description}`;
  const candidates = [];

  for (const c of existingComplaints) {
    if (['Resolved', 'Rejected'].includes(c.status)) continue;

    const sameVillage = village && c.village && c.village.toLowerCase() === village.toLowerCase();
    const sameWard = ward && c.ward && c.ward.toLowerCase() === ward.toLowerCase();
    const sameCategory = category && c.category && c.category.toLowerCase() === category.toLowerCase();

    const similarity = calculateSimilarity(inputText, `${c.title} ${c.description}`);

    let score = 0;
    if (sameCategory) score += 0.35;
    if (sameVillage) score += 0.25;
    if (sameWard) score += 0.15;
    score += similarity * 0.6;

    if ((sameCategory && sameVillage && similarity >= 0.15) || score >= 0.72) {
      candidates.push({
        complaintId: c.complaintId,
        title: c.title,
        category: c.category,
        village: c.village,
        ward: c.ward,
        status: c.status,
        submittedAt: c.submittedAt || c.createdAt,
        matchScore: Math.min(99, Math.round(score * 100))
      });
    }
  }

  return candidates.sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
}

module.exports = {
  suggestCategory,
  suggestPriority,
  findPotentialDuplicates
};
