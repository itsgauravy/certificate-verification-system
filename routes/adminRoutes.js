const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated } = require('../middleware/auth');

router.post('/login', adminController.login);
router.post('/logout', adminController.logout);
router.get('/check-auth', isAuthenticated, adminController.checkAuth);
router.get('/applications', isAuthenticated, adminController.getApplications);
router.get('/applications/:id', isAuthenticated, adminController.getApplication);
router.put('/applications/:id/approve', isAuthenticated, adminController.approveApplication);
router.put('/applications/:id/reject', isAuthenticated, adminController.rejectApplication);
router.delete('/applications/:id', isAuthenticated, adminController.deleteApplication);
router.get('/export', isAuthenticated, adminController.exportToExcel);

module.exports = router;
