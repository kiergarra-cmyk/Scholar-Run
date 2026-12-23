// Game rules: start at the Admin Building with 5 Energy, visit 6 locations once each.
// Correct = 20 points + the location's Energy reward. Wrong = -1 Energy. 0 Energy ends the run.
const crypto = require('crypto');
const router = require('express').Router();
const { sequelize } = require('../models');

const q = async (sql, replacements, transaction) => (await sequelize.query(sql, { replacements, transaction }))[0];
const fail = (status, message) => Object.assign(new Error(message), { status, code: 'GAME_RULE' });
const token = () => crypto.randomBytes(16).toString('hex');

async function findPlayer(req, t) {
  const [p] = await q(`SELECT p.*, s.status, s.join_pin FROM players p JOIN game_sessions s USING (session_id)
    WHERE p.token = ? ${t ? 'FOR UPDATE OF p' : ''}`, [req.get('X-Player-Token') || ''], t);
  if (!p) throw fail(401, 'Join a game first.');
  return p;
}

router.post('/sessions', async (req, res) => {
  const hostToken = token();
  for (let i = 0; i < 5; i += 1) {
    const [s] = await q(`INSERT INTO game_sessions (join_pin, host_token) VALUES (?, ?)
      ON CONFLICT (join_pin) DO NOTHING RETURNING join_pin`, [String(crypto.randomInt(100000, 1000000)), hostToken]);
    if (s) return res.status(201).json({ code: s.join_pin, host_token: hostToken });
  }
  throw fail(503, 'Please try again.');
});

router.post('/sessions/:code/close', async (req, res) => {
  const rows = await q(`UPDATE game_sessions SET status = 'CLOSED', ended_at = now()
    WHERE join_pin = ? AND host_token = ? AND status = 'OPEN' RETURNING session_id`,
    [req.params.code, req.get('X-Host-Token') || '']);
  if (!rows.length) throw fail(403, 'Only the host can close an open game.');
  res.json({ status: 'CLOSED' });
});

router.post('/sessions/:code/players', async (req, res) => {
  const { school_id, nickname } = req.body || {};
  const id = String(school_id || '').trim();
  const name = String(nickname || '').trim();
  if (!/^\d{4}-\d{4}$/.test(id) || name.length < 2 || name.length > 24) {
    throw fail(400, 'Use a school ID like 2024-0001 and a nickname of 2 to 24 letters.');
  }
  const [s] = await q(`SELECT * FROM game_sessions WHERE join_pin = ? AND status = 'OPEN'`, [req.params.code]);
  if (!s) throw fail(404, 'No open game has that code.');
  await q(`INSERT INTO users (school_id, full_name, email) VALUES (?, ?, ?) ON CONFLICT (school_id) DO NOTHING`,
    [id, name, `${id}@demo.local`]);
  const [p] = await q(`INSERT INTO players (session_id, user_id, nickname, token)
    SELECT ?, user_id, ?, ? FROM users WHERE school_id = ?
    ON CONFLICT DO NOTHING RETURNING token`, [s.session_id, name, token(), id]);
  if (!p) throw fail(409, 'That school ID or nickname is already in this game.');
  res.status(201).json(p);
});

router.get('/run', async (req, res) => {
  const p = await findPlayer(req);
  const locations = await q(`SELECT l.location_id, l.name, l.energy_reward, qu.question_id, qu.question_text,
      (SELECT json_agg(json_build_object('id', c.choice_id, 'text', c.choice_text) ORDER BY c.choice_id)
         FROM question_choices c WHERE c.question_id = qu.question_id) AS choices
    FROM locations l JOIN questions qu USING (location_id)
    WHERE qu.question_id NOT IN (SELECT question_id FROM answers WHERE player_id = ?)
    ORDER BY l.location_id`, [p.player_id]);
  const over = p.completed || p.energy <= 0 || p.status === 'CLOSED';
  res.json({ code: p.join_pin, energy: p.energy, score: p.score, completed: p.completed, over, locations: over ? [] : locations });
});

router.post('/run/answer', async (req, res) => {
  const result = await sequelize.transaction(async (t) => {
    const p = await findPlayer(req, t);
    if (p.completed || p.energy <= 0 || p.status === 'CLOSED') throw fail(409, 'This run is over.');
    const [c] = await q(`SELECT c.*, l.energy_reward FROM question_choices c
      JOIN questions qu USING (question_id) JOIN locations l USING (location_id)
      WHERE c.choice_id = ?`, [Number(req.body?.choice_id) || 0], t);
    if (!c) throw fail(400, 'Unknown choice.');
    const added = await q(`INSERT INTO answers (player_id, question_id, choice_id) VALUES (?, ?, ?)
      ON CONFLICT DO NOTHING RETURNING answer_id`, [p.player_id, c.question_id, c.choice_id], t);
    if (!added.length) throw fail(409, 'You already visited that location.');
    const energy = p.energy + (c.is_correct ? c.energy_reward : -1);
    let score = p.score + (c.is_correct ? 20 : 0);
    const [{ n }] = await q('SELECT COUNT(*)::int AS n FROM answers WHERE player_id = ?', [p.player_id], t);
    const completed = n === 6 && energy > 0;
    if (completed) score = Math.round(score * (1 + energy / 10));
    await q('UPDATE players SET energy = ?, score = ?, completed = ? WHERE player_id = ?',
      [energy, score, completed, p.player_id], t);
    return { correct: c.is_correct };
  });
  res.json(result);
});

router.get('/sessions/:code/leaderboard', async (req, res) => {
  res.json(await q(`SELECT p.nickname, p.score, p.energy, p.completed FROM players p
    JOIN game_sessions s USING (session_id) WHERE s.join_pin = ?
    ORDER BY p.completed DESC, p.score DESC, p.nickname`, [req.params.code]));
});
module.exports = router;
