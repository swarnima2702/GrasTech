import express from 'express';
import { getContactMessages, sendContactMessage } from '../controllers/contactController.js';
import { verifyToken } from '../middleware/auth.js';
import { isAdmin } from '../middleware/admin.js';

const router = express.Router();

router.post('/', sendContactMessage);
router.get('/', verifyToken, isAdmin, getContactMessages);

export default router;
