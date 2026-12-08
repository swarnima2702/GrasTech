import ContactMessage from "../models/contactMessage.js";
import { normalizeEmail, validateEmail } from "../services/authService.js";
import { isDatabaseReady } from "../utils/fallbackStore.js";

// simple spam guard: at most 5 messages per IP address every 10 minutes
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recentByIp = new Map();

const isRateLimited = (ip) => {
  const now = Date.now();
  const recent = (recentByIp.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    recentByIp.set(ip, recent);
    return true;
  }
  recent.push(now);
  recentByIp.set(ip, recent);
  return false;
};

// POST /contact  { name, email, subject, message }  (public)
export const sendContactMessage = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = normalizeEmail(String(req.body.email || ""));
    const subject = String(req.body.subject || "Placement support").trim();
    const message = String(req.body.message || "").trim();

    if (!name) return res.status(400).json({ success: false, message: "Please enter your name." });
    if (!validateEmail(email)) return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    if (message.length < 10) return res.status(400).json({ success: false, message: "Please write a message of at least 10 characters." });
    if (message.length > 2000) return res.status(400).json({ success: false, message: "Please keep your message under 2000 characters." });

    if (isRateLimited(req.ip)) {
      return res.status(429).json({ success: false, message: "Too many messages. Please try again in a few minutes." });
    }

    if (!isDatabaseReady()) {
      return res.status(503).json({ success: false, message: "Messages can't be saved right now. Please try again later." });
    }

    await ContactMessage.create({ name, email, subject, message });

    res.status(201).json({
      success: true,
      message: `Thank you, ${name.split(" ")[0]}! Your message has been received - we'll reply within 24 hours 💌`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /contact  (admin only) -> all messages, newest first
export const getContactMessages = async (req, res) => {
  try {
    if (!isDatabaseReady()) return res.status(200).json({ success: true, messages: [] });
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
