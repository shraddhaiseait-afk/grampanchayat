const Category = require('../models/Category');
const Department = require('../models/Department');
const Officer = require('../models/Officer');
const { generateSeedBundle } = require('./seedData');

async function ensureProductionData() {
  const bundle = await generateSeedBundle();

  if ((await Category.countDocuments()) === 0) {
    await Category.insertMany(bundle.DEFAULT_CATEGORIES);
  }

  let departments = await Department.find().lean();
  if (departments.length === 0) {
    departments = await Department.insertMany(bundle.DEFAULT_DEPARTMENTS);
  }

  if ((await Officer.countDocuments()) === 0) {
    const departmentByCode = Object.fromEntries(departments.map((department) => [department.code, department]));
    const officers = bundle.officerTemplates
      .filter((officer) => departmentByCode[officer.deptCode])
      .map((officer) => ({
        name: officer.name,
        designation: officer.designation,
        email: officer.email,
        mobile: officer.mobile,
        department: departmentByCode[officer.deptCode]._id,
        assignedWards: officer.assignedWards,
        isActive: true
      }));
    if (officers.length) await Officer.insertMany(officers);
  }
}

module.exports = { ensureProductionData };

