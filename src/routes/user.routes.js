const { Router } = require('express');
const { param } = require('express-validator');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const userController = require('../controllers/user.controller');
const { roleRules } = require('../validators/auth.validator');

const router = Router();

router.use(requireUser('ADMIN'));

router.get('/', userController.list);
router.patch(
  '/:id/role',
  param('id').isInt({ min: 1 }).withMessage('id must be a positive whole number'),
  roleRules,
  validate,
  userController.changeRole
);

module.exports = router;
