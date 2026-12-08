import Student from "../models/student.js";
import Company from "../models/company.js";
import { isDatabaseReady, fallbackCompanyStore, fallbackStudentStore } from "../utils/fallbackStore.js";
import { parsePackageLpa } from "../utils/package.js";

// GET /stats  -> live numbers for the Home page
export const getStats = async (req, res) => {
  try {
    let studentCount;
    let drives;

    if (isDatabaseReady()) {
      [studentCount, drives] = await Promise.all([
        Student.countDocuments({ role: "student" }),
        Company.find().select("companyName salaryPackage status"),
      ]);
    } else {
      studentCount = fallbackStudentStore.list().length;
      drives = fallbackCompanyStore.list();
    }

    const companyNames = new Set(drives.map((drive) => String(drive.companyName).trim().toLowerCase()));
    const highestPackage = Math.max(0, ...drives.map((drive) => parsePackageLpa(drive.salaryPackage)));

    res.status(200).json({
      success: true,
      stats: {
        students: studentCount,
        companies: companyNames.size,
        openDrives: drives.filter((drive) => drive.status !== "Closed").length,
        highestPackage,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
