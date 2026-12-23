'use strict';
// [location, energy reward, question, correct, wrong, wrong]
const data = [
  ['Library', 1, 'Which system do many libraries use to classify books?', 'Dewey Decimal', 'Binary', 'Morse'],
  ['Computer Laboratory', 1, 'What does CPU stand for?', 'Central Processing Unit', 'Computer Power Unit', 'Central Print Utility'],
  ['Canteen', 1, 'Which nutrient mainly builds muscle?', 'Protein', 'Sugar', 'Salt'],
  ['Gymnasium', 0, 'How many players of one team are on a volleyball court?', '6', '5', '11'],
  ['Registrar', 0, 'Which document lists your grades?', 'Transcript of records', 'Receipt', 'Library card'],
  ['Clinic', 1, 'What is normal human body temperature?', 'About 37 °C', 'About 50 °C', 'About 20 °C'],
];
module.exports = {
  async up(qi) {
    const run = (sql, replacements) => qi.sequelize.query(sql, { replacements });
    for (const [i, [name, reward, text, right, ...wrong]] of data.entries()) {
      const n = i + 1;
      await run('INSERT INTO locations (name, energy_reward) VALUES (?, ?)', [name, reward]);
      await run('INSERT INTO questions (location_id, question_text) VALUES (?, ?)', [n, text]);
      const choices = [[right, true], ...wrong.map((w) => [w, false])];
      choices.push(...choices.splice(0, i % 3)); // vary where the right answer sits
      for (const [c, ok] of choices) await run('INSERT INTO question_choices (question_id, choice_text, is_correct) VALUES (?, ?, ?)', [n, c, ok]);
    }
    await run(`INSERT INTO game_sessions (join_pin, host_token, status, ended_at) VALUES ('123456', 'seed', 'CLOSED', now())`);
    for (const [i, [nick, score]] of [['Ana', 216], ['Ben', 180], ['Cara', 140]].entries()) {
      await run('INSERT INTO users (school_id, full_name, email) VALUES (?, ?, ?)', [`2099-000${i + 1}`, nick, `${nick}@demo.local`]);
      await run('INSERT INTO players (session_id, user_id, nickname, token, score, energy, completed) VALUES (1, ?, ?, ?, ?, 5, true)', [i + 1, nick, `seed-${i}`, score]);
    }
    await run(`INSERT INTO answers (player_id, question_id, choice_id)
      SELECT p.player_id, c.question_id, c.choice_id FROM players p CROSS JOIN question_choices c WHERE c.is_correct`);
  },
  async down(qi) {
    await qi.sequelize.query('TRUNCATE users, locations, game_sessions RESTART IDENTITY CASCADE');
  },
};
