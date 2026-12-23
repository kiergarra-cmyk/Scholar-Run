const { Sequelize } = require('sequelize');
const env = require('../config/env');
const config = require('../config/database')[env.nodeEnv] || require('../config/database').development;
module.exports = { sequelize: new Sequelize(config) };
