import bcrypt from 'bcrypt';
import Student from '../models/student.js';
import CompanyAccount from '../models/companyAccount.js';
import { createAuthToken, normalizeEmail, sanitizeUser } from '../services/authService.js';

// POST /student/login  or  POST /company/login
export const loginController = async (req, res) => {
  try {
    const { email, password, role = 'student' } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    if (role !== 'student' && role !== 'company') {
      return res.status(400).json({ success: false, message: 'Invalid account type.' });
    }

    const Account = role === 'company' ? CompanyAccount : Student;
    const account = await Account.findOne({ email: normalizeEmail(email) });

    if (!account) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (role === 'student' && (account.authProvider !== 'local' || !account.password)) {
      return res.status(401).json({ success: false, message: 'This account uses Google sign-in. Please continue with Google.' });
    }

    const isPasswordValid = await bcrypt.compare(password, account.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    res.status(200).json({
      success: true,
      message: 'Welcome back! 🌸',
      token: createAuthToken(account),
      user: sanitizeUser(account),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Login failed.' });
  }
};

// POST /student/google  { credential }
export const googleAuthController = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ success: false, message: 'Google credential is required.' });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({ success: false, message: 'Google sign-in is not configured on the server.' });
    }

    const { OAuth2Client } = await import('google-auth-library');
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload?.email) {
      return res.status(400).json({ success: false, message: 'Google account email could not be verified.' });
    }

    const email = normalizeEmail(payload.email);
    let student = await Student.findOne({ email });

    if (!student) {
      student = await Student.create({
        name: payload.name || 'Google User',
        email,
        password: null,
        course: 'Not provided',
        skills: 'Not provided',
        role: 'student',
        authProvider: 'google',
        googleId: payload.sub,
        profilePicture: payload.picture || '',
      });
    } else if (!student.googleId && payload.sub) {
      student.googleId = payload.sub;
      student.profilePicture = payload.picture || student.profilePicture || '';
      await student.save();
    }

    res.status(200).json({
      success: true,
      message: 'Google login successful.',
      token: createAuthToken(student),
      user: sanitizeUser(student),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Google authentication failed.' });
  }
};
