const { Router } = require('express');
const router = Router();
const requireUser = require('../middlewares/require-user');
const questionSetsController = require('../controllers/question-sets.controller');
const { GameSession, QuestionSet, Question, Choice } = require('../models');

router.use(requireUser());

router.get('/', questionSetsController.list);
router.get('/:id', questionSetsController.get);
router.post('/', requireUser('HOST', 'ADMIN'), questionSetsController.create);
router.patch('/:id', requireUser('HOST', 'ADMIN'), questionSetsController.update);
router.delete('/:id', requireUser('HOST', 'ADMIN'), questionSetsController.remove);

// Note: Because this router is mounted at /question-sets in src/routes/index.js,
// this route is currently /question-sets/:id/questions (move to session.routes.js if you want /sessions/:id/questions).
router.get('/:id/questions', async (req, res, next) => {
  try {
    const session = await GameSession.findByPk(req.params.id, {
      include: [
        {
          model: QuestionSet,
          as: 'questionSet',
          include: [
            {
              model: Question,
              as: 'questions',
              include: [
                {
                  model: Choice,
                  as: 'choices',
                  attributes: { exclude: ['is_correct'] },
                },
              ],
            },
          ],
        },
      ],
    });

    if (!session) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Game session not found.',
        },
      });
    }

    if (!session.questionSet) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'No question set linked to this session.',
        },
      });
    }

    return res.status(200).json({
      status: 'success',
      data: {
        session_id: session.id,
        questions: session.questionSet.questions || [],
      },
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;