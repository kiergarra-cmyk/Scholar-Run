const { Router } = require('express');
const currentUser = require('../middlewares/current-user');

const router = Router();

const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const sessionsRouter = require('./session.routes');
const runsRoutes = require('./runs.routes');
const leaderboardRoutes = require('./leaderboard.routes');

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/sessions', sessionsRouter);
router.use('/runs', runsRoutes);
router.use('/leaderboard', leaderboardRoutes);

router.use(currentUser);
router.use('/question-sets', require('./question-set.routes'));

module.exports = router;
