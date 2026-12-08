const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const authValidator = require('../validators/auth.validator');
const validate = require('../middlewares/validate');
const requireUser = require('../middlewares/require-user');

const router = Router();

router.post('/register', authValidator.registerRules, validate, authController.register);
router.post('/login', authValidator.loginRules, validate, authController.login);
router.get('/me', requireUser(), authController.me);

module.exports = router;
