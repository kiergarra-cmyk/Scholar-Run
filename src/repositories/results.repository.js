const { QueryTypes } = require('sequelize');
const { sequelize } = require('../models');

async function findFinishedGamePlayers(since) {
  const sql = `
    SELECT CAST(s.session_id AS TEXT) AS session_code,
           s."createdAt" AS started_at,
           s."updatedAt" AS ended_at,
           u.school_id,
           u.full_name AS nickname,
           r.final_score AS score,
           (r.status = 'COMPLETED') AS completed
    FROM tournament_sessions s
    JOIN runs r ON r.session_id = s.session_id
    JOIN players p ON p.player_id = r.player_id
    JOIN users u ON u.user_id = p.user_id
    WHERE s.status = 'CLOSED'
      AND (CAST(:since AS timestamptz) IS NULL OR s."updatedAt" > CAST(:since AS timestamptz))
    ORDER BY s."updatedAt", r.final_score DESC
  `;
  return sequelize.query(sql, {
    type: QueryTypes.SELECT,
    replacements: { since: since ? new Date(since).toISOString() : null },
  });
}

module.exports = {
  findFinishedGamePlayers,
};