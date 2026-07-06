const express = require('express');
const { getNearbyIncidents, respondToIncident } = require('../controllers/volunteerController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const router = express.Router();

router.get('/nearby', authenticateToken, authorizeRole('volunteer'), getNearbyIncidents);
router.post('/incidents/:id/respond', authenticateToken, authorizeRole('volunteer'), respondToIncident);

module.exports = router;
