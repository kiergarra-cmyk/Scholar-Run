const express = require('express');
const router = express.Router();
const { getTournamentResults } = require('../controllers/results.controller');

// Mounted at /api/v1/results in routes/index.js
router.get('/', getTournamentResults);

module.exports = router;