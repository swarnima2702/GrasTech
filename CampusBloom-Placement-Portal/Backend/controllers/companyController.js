import mongoose from "mongoose";
import Company from "../models/company.js";
import CompanyAccount from "../models/companyAccount.js";
import Application from "../models/application.js";
import { sanitizeUser } from "../services/authService.js";
import { isDatabaseReady, fallbackCompanyStore } from "../utils/fallbackStore.js";

const DRIVE_FIELDS = ["companyName", "role", "salaryPackage", "location", "about", "perks", "status"];
const PROFILE_FIELDS = ["companyName", "industry", "location", "about"];

const pick = (body, fields) =>
  fields.reduce((data, field) => {
    if (body[field] === undefined) return data;
    if (field === "perks") {
      data.perks = Array.isArray(body.perks)
        ? body.perks.map((perk) => String(perk).trim()).filter(Boolean)
        : String(body.perks).split(",").map((perk) => perk.trim()).filter(Boolean);
    } else {
      data[field] = typeof body[field] === "string" ? body[field].trim() : body[field];
    }
    return data;
  }, {});

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// a company account can only change its own drives; an admin can change any drive
const canEditDrive = (account, drive) =>
  account.role === "admin" || String(drive.postedBy) === String(account._id);

// POST /company  (admin or company)
export const addCompany = async (req, res) => {
  try {
    const data = pick(req.body, DRIVE_FIELDS);

    // company accounts always post under their own name
    if (req.account.role === "company") {
      data.companyName = req.account.companyName;
      data.postedBy = req.account._id;
    }

    if (!data.companyName) return res.status(400).json({ success: false, message: "Please provide company name" });
    if (!data.role) return res.status(400).json({ success: false, message: "Please provide job role" });
    if (!data.salaryPackage) return res.status(400).json({ success: false, message: "Please provide salary package" });
    if (!data.location) return res.status(400).json({ success: false, message: "Please provide location" });

    const company = isDatabaseReady() ? await Company.create(data) : fallbackCompanyStore.create(data);

    res.status(201).json({
      success: true,
      message: "Drive added successfully 🌷",
      company,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /company  -> all drives (public)
export const getCompany = async (req, res) => {
  try {
    const companies = isDatabaseReady()
      ? await Company.find().sort({ createdAt: -1 })
      : fallbackCompanyStore.list();

    res.status(200).json({ success: true, companies });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /company/mine  -> drives posted by the logged-in company
export const getMyDrives = async (req, res) => {
  try {
    const companies = isDatabaseReady()
      ? await Company.find({ postedBy: req.account._id }).sort({ createdAt: -1 })
      : fallbackCompanyStore.listByOwner(req.account._id);

    res.status(200).json({ success: true, companies });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /company/:id
export const getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;
    const company = isDatabaseReady()
      ? isValidId(id) ? await Company.findById(id) : null
      : fallbackCompanyStore.getById(id);

    if (!company) return res.status(404).json({ success: false, message: "Company not found" });

    res.status(200).json({ success: true, message: "Company fetched successfully", company });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /company/:id  (admin or owner company)
export const updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = pick(req.body, DRIVE_FIELDS);
    if (req.account.role === "company") delete updates.companyName;

    if (!isDatabaseReady()) {
      const company = fallbackCompanyStore.update(id, updates);
      if (!company) return res.status(404).json({ success: false, message: "Company not found" });
      return res.status(200).json({ success: true, message: "Drive updated successfully", company });
    }

    const drive = isValidId(id) ? await Company.findById(id) : null;
    if (!drive) return res.status(404).json({ success: false, message: "Company not found" });
    if (!canEditDrive(req.account, drive)) {
      return res.status(403).json({ success: false, message: "You can only edit your own drives" });
    }

    Object.assign(drive, updates);
    await drive.save();

    res.status(200).json({ success: true, message: "Drive updated successfully", company: drive });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /company/:id  (admin or owner company)
export const deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isDatabaseReady()) {
      const deleted = fallbackCompanyStore.delete(id);
      if (!deleted) return res.status(404).json({ success: false, message: "Company not found" });
      return res.status(200).json({ success: true, message: "Drive deleted successfully" });
    }

    const drive = isValidId(id) ? await Company.findById(id) : null;
    if (!drive) return res.status(404).json({ success: false, message: "Company not found" });
    if (!canEditDrive(req.account, drive)) {
      return res.status(403).json({ success: false, message: "You can only delete your own drives" });
    }

    await drive.deleteOne();
    await Application.deleteMany({ drive: drive._id });
    res.status(200).json({ success: true, message: "Drive deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /company/profile  -> logged-in company account
export const getCompanyProfile = async (req, res) => {
  res.status(200).json({ success: true, user: sanitizeUser(req.account) });
};

// PUT /company/profile  -> update logged-in company account
export const updateCompanyProfile = async (req, res) => {
  try {
    const updates = pick(req.body, PROFILE_FIELDS);
    if (updates.companyName === "") {
      return res.status(400).json({ success: false, message: "Company name cannot be empty" });
    }

    const account = await CompanyAccount.findByIdAndUpdate(req.account._id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    // keep the name on this company's drives in sync
    if (updates.companyName) {
      await Company.updateMany({ postedBy: account._id }, { companyName: account.companyName });
    }

    res.status(200).json({
      success: true,
      message: "Company profile updated successfully 💜",
      user: sanitizeUser(account),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
