import Student from '../models/student.js';
import CompanyAccount from '../models/companyAccount.js';
import { verifyAuthToken } from '../services/authService.js';

// Checks the "Authorization: Bearer <token>" header and loads the logged-in account
export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Please log in first.' });
    }

    const decodedToken = verifyAuthToken(token);
    const Account = decodedToken.role === 'company' ? CompanyAccount : Student;
    const account = await Account.findById(decodedToken.id).select('-password');

    if (!account) {
      return res.status(401).json({ success: false, message: 'Account not found.' });
    }

    req.user = decodedToken;
    req.account = account;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
  }
};
