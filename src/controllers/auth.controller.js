const { matchedData } = require('express-validator');
﻿const authService = require('../services/auth.service');
const { toJson } = require('../utils/user-json');

async function register(req, res, next) {
  try {
    const user = await authService.register(matchedData(req));
    return res.status(201).json({ user: toJson(user) });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(matchedData(req));
    return res.status(200).json({
      token: result.token,
      token_type: result.token_type,
      expires_in: result.expires_in,
      user: toJson(result.user),
    });
  } catch (err) {
    return next(err);
  }
}

function me(req, res) {
  return res.status(200).json({ user: toJson(req.account) });
}

module.exports = { register, login, me };
