const resultsService = require('../services/results.service');

// GET /api/v1/results[?since=<ISO date>]
// The X-Hub-Key check already ran in middlewares/hub-key.js.
async function getTournamentResults(req, res, next) {
  try {
    const results = await resultsService.listFinishedGames(req.query.since);
    res.status(200).json({ results });
  } catch (error) {
    next(error);
  }
}

module.exports = { getTournamentResults };