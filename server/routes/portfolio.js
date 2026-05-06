const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Middleware to ensure user is a provider and attach provider_id
const providerMiddleware = async (req, res, next) => {
  if (req.user.role !== 'provider') {
    return res.status(403).json({ error: 'Only providers can manage portfolio' });
  }
  try {
    const [providers] = await pool.query('SELECT id FROM providers WHERE user_id = ?', [req.user.id]);
    if (providers.length === 0) return res.status(404).json({ error: 'Provider record not found' });
    req.provider_id = providers[0].id;
    next();
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/portfolio - get provider's portfolio items
router.get('/', authMiddleware, providerMiddleware, async (req, res) => {
  try {
    const [items] = await pool.query('SELECT * FROM portfolio_items WHERE provider_id = ? ORDER BY created_at DESC', [req.provider_id]);
    res.json(items);
  } catch (err) {
    console.error('Get portfolio error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/portfolio - add a portfolio item
router.post('/', authMiddleware, providerMiddleware, async (req, res) => {
  try {
    const { media_type, media_url, description, service_id } = req.body;
    if (!media_url) {
      return res.status(400).json({ error: 'Media URL is required' });
    }

    const [result] = await pool.query(
      'INSERT INTO portfolio_items (provider_id, media_type, media_url, description, service_id) VALUES (?, ?, ?, ?, ?)',
      [req.provider_id, media_type || 'image', media_url, description || '', service_id || null]
    );

    res.status(201).json({ id: result.insertId, message: 'Portfolio item added successfully' });
  } catch (err) {
    console.error('Add portfolio error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/portfolio/:id - update a portfolio item
router.put('/:id', authMiddleware, providerMiddleware, async (req, res) => {
  try {
    const { media_type, media_url, description, service_id } = req.body;
    
    // First ensure the item belongs to the provider
    const [items] = await pool.query('SELECT id FROM portfolio_items WHERE id = ? AND provider_id = ?', [req.params.id, req.provider_id]);
    if (items.length === 0) return res.status(404).json({ error: 'Portfolio item not found' });

    const updates = [];
    const params = [];
    
    if (media_type) { updates.push('media_type = ?'); params.push(media_type); }
    if (media_url) { updates.push('media_url = ?'); params.push(media_url); }
    if (description !== undefined) { updates.push('description = ?'); params.push(description); }
    if (service_id !== undefined) { updates.push('service_id = ?'); params.push(service_id); }
    
    if (updates.length === 0) return res.status(400).json({ error: 'Nothing to update' });
    
    params.push(req.params.id);
    await pool.query(`UPDATE portfolio_items SET ${updates.join(', ')} WHERE id = ?`, params);
    
    res.json({ message: 'Portfolio item updated successfully' });
  } catch (err) {
    console.error('Update portfolio error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/portfolio/:id - delete a portfolio item
router.delete('/:id', authMiddleware, providerMiddleware, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM portfolio_items WHERE id = ? AND provider_id = ?', [req.params.id, req.provider_id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Portfolio item not found' });
    }
    res.json({ message: 'Portfolio item deleted successfully' });
  } catch (err) {
    console.error('Delete portfolio error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
