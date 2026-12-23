const router = require('express').Router();
const results = require('../services/results.service');
const gameInfo = require('../config/game-info');

router.get('/health', require('../controllers/health.controller').getHealth);
router.get('/game-info', require('../controllers/game-info.controller').getGameInfo);
router.get('/results', require('../middlewares/hub-key'), async (req, res) => {
  const since = req.query.since ? new Date(req.query.since) : null;
  if (since && Number.isNaN(since.getTime())) {
    return res.status(400).json({ error: { code: 'BAD_SINCE', message: 'since must be a date.' } });
  }
  res.json({ game: gameInfo.slug, generated_at: new Date().toISOString(), results: await results.listFinishedGames(since) });
});
router.use(require('./game.routes'));
module.exports = router;
