const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { receiver_id } = req.body;
    if (!receiver_id) return res.status(400).json({ error: 'Receiver ID required' });
    const duration = Math.floor(Math.random() * 300) + 10;
    const [result] = await pool.query(
      'INSERT INTO calls (caller_id, receiver_id, duration) VALUES (?, ?, ?)',
      [req.user.id, receiver_id, duration]
    );
    res.status(201).json({ id: result.insertId, caller_id: req.user.id, receiver_id, duration });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

router.get('/', authMiddleware, async (req, res) => {
  try {
    const [calls] = await pool.query(
      `SELECT c.*, 
        caller.name as caller_name, caller.initials as caller_initials, caller.color as caller_color,
        receiver.name as receiver_name, receiver.initials as receiver_initials, receiver.color as receiver_color
       FROM calls c
       JOIN users caller ON c.caller_id = caller.id
       JOIN users receiver ON c.receiver_id = receiver.id
       WHERE c.caller_id = ? OR c.receiver_id = ?
       ORDER BY c.created_at DESC`,
      [req.user.id, req.user.id]
    );
    res.json(calls);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;
