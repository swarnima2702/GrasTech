import Student from "../models/student.js";
import { sanitizeUser, validateEmail, normalizeEmail } from "../services/authService.js";
import { isDatabaseReady, fallbackStudentStore } from "../utils/fallbackStore.js";

// Only these fields are shown on the public Students page (no emails / passwords)
const PUBLIC_FIELDS = "name course skills college location headline summary profilePicture graduationYear certifications createdAt";

// Fields a student is allowed to edit from the dashboard
const EDITABLE_FIELDS = ["name", "course", "skills", "college", "location", "headline", "summary", "graduationYear", "certifications"];

const pickEditable = (body) =>
  EDITABLE_FIELDS.reduce((updates, field) => {
    if (typeof body[field] === "string") updates[field] = body[field].trim();
    return updates;
  }, {});

// GET /student  -> public list for the Students page
export const getStudent = async (req, res) => {
  try {
    const student = isDatabaseReady()
      ? await Student.find({ role: "student" }).select(PUBLIC_FIELDS).sort({ createdAt: -1 })
      : fallbackStudentStore.list();

    res.status(200).json({
      success: true,
      message: "Students fetched successfully",
      student,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /student  (admin only) -> add a student profile manually
export const addStudent = async (req, res) => {
  try {
    const { name, email, course, skills } = req.body;

    if (!name) return res.status(400).json({ success: false, message: "Please provide name" });
    if (!email) return res.status(400).json({ success: false, message: "Please provide email" });
    if (!validateEmail(email)) return res.status(400).json({ success: false, message: "Please provide a valid email" });
    if (!course) return res.status(400).json({ success: false, message: "Please provide course" });
    if (!skills) return res.status(400).json({ success: false, message: "Please provide skills" });

    const data = { ...pickEditable(req.body), email: normalizeEmail(email), role: "student" };

    if (!isDatabaseReady()) {
      const student = fallbackStudentStore.create(data);
      return res.status(201).json({ success: true, message: "Student added (temporary mode)", student });
    }

    const exists = await Student.findOne({ email: data.email });
    if (exists) {
      return res.status(409).json({ success: false, message: "A student with this email already exists" });
    }

    const student = await Student.create(data);
    res.status(201).json({ success: true, message: "Student added successfully", student: sanitizeUser(student) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /student/me  -> logged-in student's own profile
export const getMyProfile = async (req, res) => {
  res.status(200).json({ success: true, user: sanitizeUser(req.account) });
};

// PUT /student/me  -> update logged-in student's profile
export const updateMyProfile = async (req, res) => {
  try {
    const updates = pickEditable(req.body);

    if (updates.name === "") {
      return res.status(400).json({ success: false, message: "Name cannot be empty" });
    }

    const student = await Student.findByIdAndUpdate(req.account._id, updates, {
      returnDocument: 'after',
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully 💜",
      user: sanitizeUser(student),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
