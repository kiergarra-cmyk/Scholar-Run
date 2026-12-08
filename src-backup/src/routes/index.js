const { Router } = require('express');
const router = Router();
const currentUser = require('../middlewares/current-user');

const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const sessionsRouter = require('./session.routes');
const runsRoutes = require('./runs.routes');
const leaderboardRoutes = require('./leaderboard.routes');

router.use('/health', healthRoutes);
router.use(currentUser);

router.use('/auth', authRoutes);
router.use('/users', require('./user.routes'));
router.use('/sessions', sessionsRouter);
router.use('/runs', runsRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/question-sets', require('./question-sets.routes'));
module.exports = router;