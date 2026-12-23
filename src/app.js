const path = require('path');
const express = require('express');
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/api/v1', require('./routes'));
app.use(require('./middlewares/not-found'));
app.use(require('./middlewares/error-handler'));
module.exports = app;
