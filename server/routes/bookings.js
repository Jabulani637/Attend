const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// POST /api/bookings — create booking (client)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { provider_id, service_id, notes, reference_image_url, portfolio_item_id } = req.body;

    if (!provider_id || !service_id) {
      return res.status(400).json({ error: 'Provider and service are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO bookings (client_id, provider_id, service_id, notes, reference_image_url, portfolio_item_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, provider_id, service_id, notes || '', reference_image_url || null, portfolio_item_id || null, 'confirmed']
    );

    res.status(201).json({
      id: result.insertId,
      client_id: req.user.id,
      provider_id,
      service_id,
      notes: notes || '',
      reference_image_url: reference_image_url || null,
      portfolio_item_id: portfolio_item_id || null,
      status: 'confirmed'
    });
  } catch (err) {
    console.error('Create booking error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/bookings — get user's bookings
router.get('/', authMiddleware, async (req, res) => {
  try {
    let query;
    const params = [req.user.id];

    if (req.user.role === 'provider') {
      query = `
        SELECT b.*, s.name as service_name, s.price,
               p.business_name as provider_name,
               u.name as client_name, u.initials as client_initials, u.color as client_color
        FROM bookings b
        JOIN services s ON b.service_id = s.id
        JOIN providers p ON b.provider_id = p.id
        JOIN users u ON b.client_id = u.id
        WHERE p.user_id = ?
        ORDER BY b.created_at DESC
      `;
    } else {
      query = `
        SELECT b.*, s.name as service_name, s.price,
               p.business_name as provider_name,
               pu.initials as provider_initials, pu.color as provider_color
        FROM bookings b
        JOIN services s ON b.service_id = s.id
        JOIN providers p ON b.provider_id = p.id
        JOIN users pu ON p.user_id = pu.id
        WHERE b.client_id = ?
        ORDER BY b.created_at DESC
      `;
    }

    const [bookings] = await pool.query(query, params);
    res.json(bookings);
  } catch (err) {
    console.error('Get bookings error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/bookings/:id — update booking status
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Valid status required' });
    }

    await pool.query('UPDATE bookings SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Booking updated', status });
  } catch (err) {
    console.error('Update booking error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
