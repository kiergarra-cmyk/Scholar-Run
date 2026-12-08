const { Router } = require('express');
const router = Router();
const { getGameInfo } = require('../controllers/game-info.controller');

router.get('/', getGameInfo);

module.exports = router;