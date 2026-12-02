import mongoose from 'mongoose';

// Temporary in-memory storage used only when MongoDB is not connected,
// so the Students / Companies pages still work during a demo.
const fallbackStudents = [];
const fallbackCompanies = [];

export const isDatabaseReady = () => mongoose.connection.readyState === 1;

const withMeta = (item, list) => ({
  ...item,
  _id: `${Date.now()}-${list.length + 1}`,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

export const fallbackStudentStore = {
  list: () => fallbackStudents.map(({ password, ...student }) => student),
  getByEmail: (email) => fallbackStudents.find((student) => student.email === email),
  getById: (id) => fallbackStudents.find((student) => student._id === id),
  create: (student) => {
    const createdStudent = withMeta(student, fallbackStudents);
    fallbackStudents.push(createdStudent);
    return createdStudent;
  },
};

export const fallbackCompanyStore = {
  list: () => [...fallbackCompanies],
  getById: (id) => fallbackCompanies.find((company) => company._id === id),
  listByOwner: (ownerId) => fallbackCompanies.filter((company) => String(company.postedBy) === String(ownerId)),
  create: (company) => {
    const createdCompany = withMeta(company, fallbackCompanies);
    fallbackCompanies.push(createdCompany);
    return createdCompany;
  },
  update: (id, updates) => {
    const index = fallbackCompanies.findIndex((company) => company._id === id);
    if (index === -1) return null;

    fallbackCompanies[index] = {
      ...fallbackCompanies[index],
      ...updates,
      _id: id,
      updatedAt: new Date().toISOString(),
    };
    return fallbackCompanies[index];
  },
  delete: (id) => {
    const index = fallbackCompanies.findIndex((company) => company._id === id);
    if (index === -1) return false;
    fallbackCompanies.splice(index, 1);
    return true;
  },
};
