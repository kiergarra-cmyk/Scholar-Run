'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const db = queryInterface.sequelize;
    const now = new Date();

    // 1. Questions & choices
    const [existingQuestions] = await db.query(
      "SELECT question_id FROM questions WHERE question_text = 'Sample Library Question' LIMIT 1"
    );
    let questionId = existingQuestions[0]?.question_id;

    if (!questionId) {
      await queryInterface.bulkInsert('questions', [{
        question_text: 'Sample Library Question',
        points: 10,
        created_at: now,
        updated_at: now,
      }]);
      const [insertedQ] = await db.query(
        "SELECT question_id FROM questions WHERE question_text = 'Sample Library Question' ORDER BY question_id DESC LIMIT 1"
      );
      questionId = insertedQ[0]?.question_id;
    }

    if (questionId) {
      const [existingChoices] = await db.query(
        `SELECT choice_id FROM question_choices WHERE question_id = ${Number(questionId)} LIMIT 1`
      );
      if (existingChoices.length === 0) {
        await queryInterface.bulkInsert('question_choices', [
          {
            question_id: questionId,
            choice_text: 'Sample Choice A',
            choice_order: 1,
            is_correct: false,
            created_at: now,
            updated_at: now,
          },
          {
            question_id: questionId,
            choice_text: 'Sample Choice B',
            choice_order: 2,
            is_correct: true,
            created_at: now,
            updated_at: now,
          },
        ]);
      }
    }

    // Fetch existing parent IDs
    const [hosts] = await db.query('SELECT host_id FROM hosts ORDER BY host_id ASC LIMIT 1');
    const [locations] = await db.query('SELECT location_id FROM locations ORDER BY location_id ASC LIMIT 2');
    const [players] = await db.query('SELECT player_id FROM players ORDER BY player_id ASC LIMIT 1');
    const [users] = await db.query('SELECT user_id FROM users ORDER BY user_id ASC LIMIT 1');

    // 2. location_routes
    if (locations.length >= 2) {
      const fromId = locations[0].location_id;
      const toId = locations[1].location_id;
      const [existingRoutes] = await db.query(
        `SELECT location_route_id FROM location_routes WHERE from_location_id = ${Number(fromId)} AND to_location_id = ${Number(toId)} LIMIT 1`
      );
      if (existingRoutes.length === 0) {
        await queryInterface.bulkInsert('location_routes', [{
          from_location_id: fromId,
          to_location_id: toId,
        }]);
      }
    }

    // 3. tournament_sessions
    let sessionId;
    const [existingSessions] = await db.query('SELECT session_id FROM tournament_sessions ORDER BY session_id ASC LIMIT 1');
    if (existingSessions.length > 0) {
      sessionId = existingSessions[0].session_id;
    } else if (hosts.length > 0) {
      await queryInterface.bulkInsert('tournament_sessions', [{
        host_id: hosts[0].host_id,
        status: 'ACTIVE',
        max_players: 10,
        createdAt: now,
        updatedAt: now,
      }]);
      const [createdSessions] = await db.query('SELECT session_id FROM tournament_sessions ORDER BY session_id DESC LIMIT 1');
      sessionId = createdSessions[0]?.session_id;
    }

    // 4. session_players
    if (sessionId && users.length > 0) {
      const userId = users[0].user_id;
      const [existingSP] = await db.query(
        `SELECT session_player_id FROM session_players WHERE session_id = ${Number(sessionId)} AND user_id = ${Number(userId)} LIMIT 1`
      );
      if (existingSP.length === 0) {
        await queryInterface.bulkInsert('session_players', [{
          session_id: sessionId,
          user_id: userId,
          createdAt: now,
          updatedAt: now,
        }]);
      }
    }

    // 5. runs & run_locations
    let runId;
    const [existingRuns] = await db.query('SELECT run_id FROM runs ORDER BY run_id ASC LIMIT 1');
    if (existingRuns.length > 0) {
      runId = existingRuns[0].run_id;
    } else if (sessionId && players.length > 0) {
      await queryInterface.bulkInsert('runs', [{
        session_id: sessionId,
        player_id: players[0].player_id,
        energy: 100,
        score: 20,
        final_score: 20,
        status: 'IN_PROGRESS',
      }]);
      const [createdRuns] = await db.query('SELECT run_id FROM runs ORDER BY run_id DESC LIMIT 1');
      runId = createdRuns[0]?.run_id;
    }

    if (runId && locations.length > 0) {
      const locId = locations[0].location_id;
      const [existingRL] = await db.query(
        `SELECT run_location_id FROM run_locations WHERE run_id = ${Number(runId)} AND location_id = ${Number(locId)} LIMIT 1`
      );
      if (existingRL.length === 0) {
        await queryInterface.bulkInsert('run_locations', [{
          run_id: runId,
          location_id: locId,
          sequence_number: 1,
        }]);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('run_locations', null, {});
    await queryInterface.bulkDelete('runs', null, {});
    await queryInterface.bulkDelete('session_players', null, {});
    await queryInterface.bulkDelete('location_routes', null, {});
    await queryInterface.bulkDelete('question_choices', null, {});
    await queryInterface.bulkDelete('questions', { question_text: 'Sample Library Question' }, {});
  },
};