const { Router } = require('express');
const { PrismaClient } = require('@prisma/client');
const { body, validationResult } = require('express-validator');
const { requireAuth } = require('../middleware/auth');

const router = Router();
const prisma = new PrismaClient();

const MAX_CONTENT = 200000;
const MAX_TITLE = 80;

// Every query below is scoped to req.user.sub: notes are private to their user,
// whatever their role. Someone else's note looks the same as a missing one.
router.use(requireAuth);

const titleOf = (content) =>
  (content.split('\n').find((line) => line.trim()) || '').trim().slice(0, MAX_TITLE);

const validContent = [
  body('content')
    .isString().withMessage('Content must be text')
    .bail()
    .isLength({ max: MAX_CONTENT }).withMessage(`Notes can be at most ${MAX_CONTENT} characters`),
];

function checkValid(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
  next();
}

const summary = { id: true, title: true, version: true, updatedAt: true };

// ── GET /api/notes ─────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const notes = await prisma.note.findMany({
      where: { userId: req.user.sub },
      orderBy: { updatedAt: 'desc' },
      select: summary,
    });
    res.json({ notes });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

// ── GET /api/notes/:id ─────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const note = await prisma.note.findFirst({
      where: { id: req.params.id, userId: req.user.sub },
      select: { ...summary, content: true },
    });
    if (!note) return res.status(404).json({ error: 'Note not found' });
    res.json({ note });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch note' });
  }
});

// ── POST /api/notes ────────────────────────────────────────────────────────────
router.post('/', validContent, checkValid, async (req, res) => {
  const { content } = req.body;
  try {
    const note = await prisma.note.create({
      data: { content, title: titleOf(content), userId: req.user.sub },
      select: summary,
    });
    res.status(201).json({ note });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save note' });
  }
});

// ── PUT /api/notes/:id ─────────────────────────────────────────────────────────
// `version` is the version the client last saw. If the note has moved on since
// (edited in another tab or device), nothing is written and 409 is returned.
router.put(
  '/:id',
  [...validContent, body('version').isInt().withMessage('Version required').toInt()],
  checkValid,
  async (req, res) => {
    const { content, version } = req.body;
    const own = { id: req.params.id, userId: req.user.sub };
    try {
      const { count } = await prisma.note.updateMany({
        where: { ...own, version },
        data: { content, title: titleOf(content), version: { increment: 1 } },
      });
      const note = await prisma.note.findFirst({ where: own, select: summary });
      if (!note) return res.status(404).json({ error: 'Note not found' });
      if (count === 0) return res.status(409).json({ error: 'Note was changed somewhere else' });
      // Not note.version: another save may have landed since the update above.
      res.json({ note: { ...note, version: version + 1 } });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to save note' });
    }
  }
);

// ── DELETE /api/notes/:id ──────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const { count } = await prisma.note.deleteMany({
      where: { id: req.params.id, userId: req.user.sub },
    });
    if (count === 0) return res.status(404).json({ error: 'Note not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

module.exports = router;
