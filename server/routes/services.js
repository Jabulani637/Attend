const express = require('express');
const pool = require('../config/db');
const { authMiddleware, providerOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/services?provider_id=X — list services for a provider (public)
router.get('/', async (req, res) => {
  try {
    const { provider_id } = req.query;
    let query = `
      SELECT s.*, p.media_url as image_url 
      FROM services s 
      LEFT JOIN portfolio_items p ON s.id = p.service_id 
    `;
    const params = [];

    if (provider_id) {
      query += ' WHERE s.provider_id = ?';
      params.push(provider_id);
    }

    query += ' ORDER BY s.created_at DESC';
    const [services] = await pool.query(query, params);
    res.json(services);
  } catch (err) {
    console.error('Get services error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/services — create service (provider only)
router.post('/', authMiddleware, providerOnly, async (req, res) => {
  try {
    const { name, price } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    // Get provider id for this user
    const [providers] = await pool.query('SELECT id FROM providers WHERE user_id = ?', [req.user.id]);
    if (providers.length === 0) {
      return res.status(404).json({ error: 'Provider profile not found' });
    }

    const providerId = providers[0].id;

    const [result] = await pool.query(
      'INSERT INTO services (provider_id, name, price) VALUES (?, ?, ?)',
      [providerId, name, price]
    );

    const serviceId = result.insertId;

    if (req.body.image_url) {
      await pool.query(
        'INSERT INTO portfolio_items (provider_id, media_type, media_url, service_id) VALUES (?, ?, ?, ?)',
        [providerId, 'image', req.body.image_url, serviceId]
      );
    }

    res.status(201).json({ id: serviceId, provider_id: providerId, name, price });
  } catch (err) {
    console.error('Create service error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/services/:id — update service (provider only, must own it)
router.put('/:id', authMiddleware, providerOnly, async (req, res) => {
  try {
    const { name, price } = req.body;

    // Verify ownership
    const [services] = await pool.query(
      `SELECT s.* FROM services s
       JOIN providers p ON s.provider_id = p.id
       WHERE s.id = ? AND p.user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (services.length === 0) {
      return res.status(404).json({ error: 'Service not found or access denied' });
    }

    const updates = [];
    const params = [];
    if (name) { updates.push('name = ?'); params.push(name); }
    if (price !== undefined) { updates.push('price = ?'); params.push(price); }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Nothing to update' });
    }

    params.push(req.params.id);
    await pool.query(`UPDATE services SET ${updates.join(', ')} WHERE id = ?`, params);

    if (req.body.image_url !== undefined) {
      const providerId = services[0].provider_id;
      // Check if a portfolio item exists for this service
      const [portfolio] = await pool.query('SELECT id FROM portfolio_items WHERE service_id = ?', [req.params.id]);
      
      if (req.body.image_url === '') {
        // Delete if empty
        if (portfolio.length > 0) {
          await pool.query('DELETE FROM portfolio_items WHERE service_id = ?', [req.params.id]);
        }
      } else if (portfolio.length > 0) {
        // Update existing
        await pool.query('UPDATE portfolio_items SET media_url = ? WHERE service_id = ?', [req.body.image_url, req.params.id]);
      } else {
        // Insert new
        await pool.query(
          'INSERT INTO portfolio_items (provider_id, media_type, media_url, service_id) VALUES (?, ?, ?, ?)',
          [providerId, 'image', req.body.image_url, req.params.id]
        );
      }
    }

    res.json({ message: 'Service updated', id: parseInt(req.params.id) });
  } catch (err) {
    console.error('Update service error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/services/:id — delete service (provider only, must own it)
router.delete('/:id', authMiddleware, providerOnly, async (req, res) => {
  try {
    const [services] = await pool.query(
      `SELECT s.id FROM services s
       JOIN providers p ON s.provider_id = p.id
       WHERE s.id = ? AND p.user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (services.length === 0) {
      return res.status(404).json({ error: 'Service not found or access denied' });
    }

    await pool.query('DELETE FROM services WHERE id = ?', [req.params.id]);
    res.json({ message: 'Service deleted' });
  } catch (err) {
    console.error('Delete service error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
