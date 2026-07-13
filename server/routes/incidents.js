const express = require('express');
const multer = require('multer');
const { getAllIncidents, createIncident, verifyIncident, deleteIncident, resolveIncident } = require('../controllers/incidentController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const router = express.Router();

const upload = multer({ dest: 'uploads/' });

router.get('/', getAllIncidents);
router.post('/', upload.single('multimedia'), createIncident);
router.post('/:id/verify', authenticateToken, authorizeRole('volunteer', 'admin'), verifyIncident);
router.post('/:id/resolve', authenticateToken, authorizeRole('admin'), resolveIncident);
router.delete('/:id', authenticateToken, authorizeRole('admin'), deleteIncident);

module.exports = router;
