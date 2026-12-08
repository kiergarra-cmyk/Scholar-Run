// The single place that maps URLs to route files.
const { Router } = require('express');
const currentUser = require('../middlewares/current-user');
const hubKey = require('../middlewares/hub-key');

const router = Router();

// Open to everyone (or key-protected), so these come before currentUser.
router.use('/health', require('./health.routes'));
router.use('/game-info', require('./game-info.routes'));
router.use('/results', hubKey, require('./results.routes'));

// From here on, req.user says who is calling (or null).
router.use(currentUser);

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/sessions', require('./session.routes'));
router.use('/runs', require('./runs.routes'));
router.use('/leaderboard', require('./leaderboard.routes'));
router.use('/question-sets', require('./question-sets.routes'));

module.exports = router;