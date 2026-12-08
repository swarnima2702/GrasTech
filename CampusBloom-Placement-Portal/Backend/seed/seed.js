// Adds demo accounts + sample placement drives so the portal isn't empty.
// Run with:  npm run seed
import "../config/env.js";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import Student from "../models/student.js";
import CompanyAccount from "../models/companyAccount.js";
import Company from "../models/company.js";
import Application from "../models/application.js";

const DEMO_PASSWORD = "Bloom@123";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "swarnimajais2719@gmail.com";

const drives = [
  { companyName: "Google", role: "Software Engineer", salaryPackage: "25 LPA", location: "Bengaluru", about: "Work on products used by billions with a team that loves clean code and kind reviews.", perks: ["Mentorship", "Hybrid", "Wellness budget"] },
  { companyName: "Microsoft", role: "Frontend Developer", salaryPackage: "21 LPA", location: "Hyderabad", about: "Build accessible, beautiful experiences for Microsoft 365 and Azure.", perks: ["Design systems", "Women in Tech circle", "Global teams"] },
  { companyName: "Adobe", role: "UI Engineer", salaryPackage: "19 LPA", location: "Noida", about: "Ship creative tools for designers with a strong visual-first culture.", perks: ["Creative Cloud", "Motion UI", "Flexible hours"] },
  { companyName: "Deloitte", role: "Business Analyst", salaryPackage: "9 LPA", location: "Gurugram", about: "Turn data into decisions for global clients across industries.", perks: ["Client exposure", "Certifications", "Hybrid"] },
  { companyName: "Infosys", role: "Systems Engineer", salaryPackage: "6.5 LPA", location: "Mysuru", about: "Start your career with structured training at the Mysuru global campus.", perks: ["Campus training", "Night shuttle", "Long-term growth"] },
];

const run = async () => {
  if (!process.env.ADMIN_PASSWORD) {
    throw new Error("ADMIN_PASSWORD is missing in .env");
  }
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing in .env");
  await mongoose.connect(process.env.MONGO_URI);

  const [password, adminPassword] = await Promise.all([
    bcrypt.hash(DEMO_PASSWORD, 10),
    bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
  ]);

  await Student.findOneAndUpdate(
    { email: ADMIN_EMAIL },
    { name: "Placement Admin", email: ADMIN_EMAIL, password: adminPassword, course: "Training & Placement Cell", skills: "Coordination", role: "admin", authProvider: "local" },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  const student = await Student.findOneAndUpdate(
    { email: "ananya@campusbloom.in" },
    {
      name: "Ananya Sharma",
      email: "ananya@campusbloom.in",
      password,
      course: "B.Tech CSE",
      skills: "React, Node.js, MongoDB, Tailwind CSS",
      college: "CampusBloom Institute of Technology",
      location: "Jaipur",
      headline: "MERN stack developer",
      summary: "Final-year student who loves building pretty, useful web apps.",
      graduationYear: "2027",
      certifications: "MERN Stack Development, Git & GitHub Essentials",
      role: "student",
      authProvider: "local",
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  const company = await CompanyAccount.findOneAndUpdate(
    { email: "hr@pinkpixel.in" },
    { companyName: "PinkPixel Labs", email: "hr@pinkpixel.in", password, industry: "Product Design & Tech", location: "Pune", about: "A design-first product studio hiring curious engineers and designers." },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  for (const drive of drives) {
    await Company.findOneAndUpdate({ companyName: drive.companyName, role: drive.role }, drive, { upsert: true });
  }

  const internDrive = await Company.findOneAndUpdate(
    { companyName: "PinkPixel Labs", role: "React Developer Intern" },
    { companyName: "PinkPixel Labs", role: "React Developer Intern", salaryPackage: "8 LPA (PPO)", location: "Pune", about: "6-month internship with a pre-placement offer for top performers.", perks: ["PPO", "Stipend", "Mentorship"], postedBy: company._id },
    { upsert: true, returnDocument: 'after' }
  );

  // a few demo applications so both dashboards have something to show
  const googleDrive = await Company.findOne({ companyName: "Google", role: "Software Engineer" });
  const microsoftDrive = await Company.findOne({ companyName: "Microsoft", role: "Frontend Developer" });
  const inFourDays = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000);
  inFourDays.setHours(10, 30, 0, 0);

  const demoApplications = [
    { drive: googleDrive, status: "Interview", interviewAt: inFourDays, note: "Technical round on Google Meet - link will be emailed." },
    { drive: microsoftDrive, status: "In review", interviewAt: null, note: "" },
    { drive: internDrive, status: "Applied", interviewAt: null, note: "" },
  ];

  for (const { drive, ...details } of demoApplications) {
    if (!drive) continue;
    await Application.findOneAndUpdate(
      { student: student._id, drive: drive._id },
      { student: student._id, drive: drive._id, ...details },
      { upsert: true, setDefaultsOnInsert: true }
    );
  }

  console.log("🌸 Seed complete! Demo logins (student/recruiter password: " + DEMO_PASSWORD + ")");
  console.log("   Student : ananya@campusbloom.in");
  console.log("   Company : hr@pinkpixel.in");
  console.log("   Admin   : " + ADMIN_EMAIL + "  (log in on the Student tab)");

  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
