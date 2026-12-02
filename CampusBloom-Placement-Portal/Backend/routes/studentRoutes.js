import express from 'express';
import { addStudent, getStudent, getMyProfile, updateMyProfile } from '../controllers/studentController.js';
import { loginController, googleAuthController } from '../controllers/authController.js';
import { requestOtpController, verifyOtpController } from '../controllers/otpController.js';
import { verifyToken } from '../middleware/auth.js';
import { isAdmin } from '../middleware/admin.js';

const router = express.Router();

// auth
router.post('/login', loginController);
router.post('/google', googleAuthController);
router.post('/otp/request', requestOtpController);
router.post('/otp/verify', verifyOtpController);

// logged-in student
router.get('/me', verifyToken, getMyProfile);
router.put('/me', verifyToken, updateMyProfile);

// students list
router.get('/', getStudent);
router.post('/', verifyToken, isAdmin, addStudent);

export default router;
