const { body, param } = require('express-validator');

const codeParam = [
  param('code')
    .trim()
    .notEmpty()
    .withMessage('Session code is required')
    .isAlphanumeric()
    .withMessage('Session code must be alphanumeric')
    .isLength({ min: 4, max: 12 })
    .withMessage('Session code must be 4 to 12 characters'),
];

const createRules = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Title must be 2 to 120 characters'),
  body('categoryId')
    .optional()
    .isInt({ min: 1 })
    .withMessage('categoryId must be a positive integer'),
  body('maxPlayers')
    .optional()
    .isInt({ min: 2, max: 200 })
    .withMessage('maxPlayers must be 2 to 200'),
];

const statusRules = [
  ...codeParam,
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['PENDING', 'ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED'])
    .withMessage('Status must be PENDING, ACTIVE, PAUSED, COMPLETED, or CANCELLED'),
];

const joinRules = [
  ...codeParam,
  body('nickname')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Nickname must be 1 to 50 characters'),
];

module.exports = {
  createRules,
  codeParam,
  statusRules,
  joinRules,
};