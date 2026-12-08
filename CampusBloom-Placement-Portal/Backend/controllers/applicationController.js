import mongoose from "mongoose";
import Application, { APPLICATION_STATUSES } from "../models/application.js";
import Company from "../models/company.js";
import { isDatabaseReady } from "../utils/fallbackStore.js";

const DRIVE_FIELDS = "companyName role salaryPackage location status postedBy";
const STUDENT_FIELDS =
  "name email course skills college location headline summary profilePicture graduationYear certifications";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// applications are always stored in MongoDB (there is no in-memory version)
const databaseMissing = (res) => {
  if (isDatabaseReady()) return false;
  res.status(503).json({
    success: false,
    message: "Applications need the database. Please check that MongoDB is running.",
  });
  return true;
};

// ---------- student side ----------

// POST /student/applications  { driveId }
export const applyToDrive = async (req, res) => {
  try {
    if (databaseMissing(res)) return;

    const { driveId } = req.body;
    if (!driveId || !isValidId(driveId)) {
      return res.status(400).json({ success: false, message: "Please choose a valid drive." });
    }

    const drive = await Company.findById(driveId);
    if (!drive) return res.status(404).json({ success: false, message: "This drive no longer exists." });
    if (drive.status === "Closed") {
      return res.status(400).json({ success: false, message: "This drive is closed and not accepting applications." });
    }

    const application = await Application.create({ student: req.account._id, drive: drive._id });
    await application.populate("drive", DRIVE_FIELDS);

    res.status(201).json({
      success: true,
      message: `Applied to ${drive.companyName} - ${drive.role} 🎉`,
      application,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "You have already applied to this drive." });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /student/applications  -> my applications, newest first
export const getMyApplications = async (req, res) => {
  try {
    if (databaseMissing(res)) return;

    const applications = await Application.find({ student: req.account._id })
      .populate("drive", DRIVE_FIELDS)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      applications: applications.filter((application) => application.drive),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /student/applications/:id  -> withdraw (only before the recruiter starts reviewing)
export const withdrawApplication = async (req, res) => {
  try {
    if (databaseMissing(res)) return;

    const { id } = req.params;
    const application = isValidId(id)
      ? await Application.findOne({ _id: id, student: req.account._id })
      : null;

    if (!application) return res.status(404).json({ success: false, message: "Application not found." });
    if (application.status !== "Applied") {
      return res.status(400).json({
        success: false,
        message: "This application is already being reviewed, so it can't be withdrawn.",
      });
    }

    await application.deleteOne();
    res.status(200).json({ success: true, message: "Application withdrawn." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ---------- recruiter / admin side ----------

// GET /company/applications  -> applicants to my drives (admin sees all)
export const getDriveApplications = async (req, res) => {
  try {
    if (databaseMissing(res)) return;

    const filter = {};
    if (req.account.role === "company") {
      const myDrives = await Company.find({ postedBy: req.account._id }).select("_id");
      filter.drive = { $in: myDrives.map((drive) => drive._id) };
    }

    const applications = await Application.find(filter)
      .populate("student", STUDENT_FIELDS)
      .populate("drive", DRIVE_FIELDS)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      applications: applications.filter((application) => application.student && application.drive),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /company/applications/:id  { status, interviewAt, note }
export const updateApplication = async (req, res) => {
  try {
    if (databaseMissing(res)) return;

    const { id } = req.params;
    const application = isValidId(id) ? await Application.findById(id).populate("drive", DRIVE_FIELDS) : null;
    if (!application || !application.drive) {
      return res.status(404).json({ success: false, message: "Application not found." });
    }

    const ownsDrive = String(application.drive.postedBy) === String(req.account._id);
    if (req.account.role !== "admin" && !ownsDrive) {
      return res.status(403).json({ success: false, message: "You can only manage applicants for your own drives." });
    }

    const { status, interviewAt, note } = req.body;

    if (status !== undefined) {
      if (!APPLICATION_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: `Status must be one of: ${APPLICATION_STATUSES.join(", ")}.` });
      }
      application.status = status;
    }

    if (interviewAt !== undefined) {
      if (!interviewAt) {
        application.interviewAt = null;
      } else {
        const date = new Date(interviewAt);
        if (Number.isNaN(date.getTime())) {
          return res.status(400).json({ success: false, message: "Please give a valid interview date and time." });
        }
        application.interviewAt = date;
      }
    }

    if (note !== undefined) application.note = String(note).trim().slice(0, 300);

    await application.save();
    await application.populate("student", STUDENT_FIELDS);

    res.status(200).json({ success: true, message: "Applicant updated 💜", application });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
