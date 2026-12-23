'use strict';
const id = 'SERIAL PRIMARY KEY';
const ref = (t, c) => `INT NOT NULL REFERENCES ${t}(${c}) ON DELETE CASCADE`;
const tables = {
  users: `user_id ${id}, school_id TEXT UNIQUE NOT NULL, full_name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, role TEXT NOT NULL DEFAULT 'player'`,
  locations: `location_id ${id}, name TEXT NOT NULL, energy_reward INT NOT NULL DEFAULT 0`,
  questions: `question_id ${id}, location_id ${ref('locations', 'location_id')}, question_text TEXT NOT NULL`,
  question_choices: `choice_id ${id}, question_id ${ref('questions', 'question_id')}, choice_text TEXT NOT NULL, is_correct BOOLEAN NOT NULL DEFAULT false`,
  game_sessions: `session_id ${id}, join_pin CHAR(6) UNIQUE NOT NULL, host_token TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'OPEN', started_at TIMESTAMPTZ DEFAULT now(), ended_at TIMESTAMPTZ`,
  players: `player_id ${id}, session_id ${ref('game_sessions', 'session_id')}, user_id ${ref('users', 'user_id')}, nickname TEXT NOT NULL, token TEXT UNIQUE NOT NULL, energy INT NOT NULL DEFAULT 5, score INT NOT NULL DEFAULT 0, completed BOOLEAN NOT NULL DEFAULT false, CONSTRAINT uq_one_seat UNIQUE (session_id, user_id), CONSTRAINT uq_nickname UNIQUE (session_id, nickname)`,
  answers: `answer_id ${id}, player_id ${ref('players', 'player_id')}, question_id ${ref('questions', 'question_id')}, choice_id ${ref('question_choices', 'choice_id')}, CONSTRAINT uq_one_answer UNIQUE (player_id, question_id)`,
};
module.exports = {
  async up(qi) {
    for (const [name, cols] of Object.entries(tables)) await qi.sequelize.query(`CREATE TABLE ${name} (${cols})`);
  },
  async down(qi) {
    for (const name of Object.keys(tables).reverse()) await qi.sequelize.query(`DROP TABLE ${name}`);
  },
};
