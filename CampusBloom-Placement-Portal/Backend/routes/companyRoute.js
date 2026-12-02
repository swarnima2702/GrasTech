import express from 'express';
import {
  addCompany,
  getCompany,
  getCompanyById,
  updateCompany,
  deleteCompany,
  getMyDrives,
  getCompanyProfile,
  updateCompanyProfile,
} from '../controllers/companyController.js';
import { loginController } from '../controllers/authController.js';
import { requestOtpController, verifyOtpController } from '../controllers/otpController.js';
import { verifyToken } from '../middleware/auth.js';
import { isAdminOrCompany } from '../middleware/admin.js';

const router = express.Router();

// auth
router.post('/login', loginController);
router.post('/otp/request', requestOtpController);
router.post('/otp/verify', verifyOtpController);

// logged-in company (keep these above "/:id")
router.get('/profile', verifyToken, isAdminOrCompany, getCompanyProfile);
router.put('/profile', verifyToken, isAdminOrCompany, updateCompanyProfile);
router.get('/mine', verifyToken, isAdminOrCompany, getMyDrives);

// placement drives
router.get('/', getCompany);
router.post('/', verifyToken, isAdminOrCompany, addCompany);
router.get('/:id', getCompanyById);
router.put('/:id', verifyToken, isAdminOrCompany, updateCompany);
router.delete('/:id', verifyToken, isAdminOrCompany, deleteCompany);

export default router;
