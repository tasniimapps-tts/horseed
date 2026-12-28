import { Router } from 'express';
import authRoutes from './auth.js';
import dashboardRoutes from './dashboard.js';
import studentRoutes from './students.js';
import periodRoutes from './periods.js';
import attendanceRoutes from './attendance.js';
import bookRoutes from './books.js';
import examRoutes from './exams.js';
import reportRoutes from './reports.js';
import settingsRoutes from './settings.js';
import batchRoutes from './batches.js';
import userRoutes from './users.js';
import liaisonRoutes from './liaison.js';
import { requireAuth, staffOnly } from '../middleware/auth.js';
import { attachUserRole } from '../middleware/loadUser.js';

const router = Router();

router.use('/auth', authRoutes);
router.use(requireAuth);
router.use(attachUserRole);

router.use('/liaison', liaisonRoutes);

router.use(staffOnly);
router.use('/dashboard', dashboardRoutes);
router.use('/students', studentRoutes);
router.use('/periods', periodRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/books', bookRoutes);
router.use('/exams', examRoutes);
router.use('/reports', reportRoutes);
router.use('/settings', settingsRoutes);
router.use('/batches', batchRoutes);
router.use('/users', userRoutes);

export default router;