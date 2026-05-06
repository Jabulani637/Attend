const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// GET /api/providers — list all providers with services
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;

    let query = `
      SELECT p.*, u.name as owner_name, u.initials, u.color, u.location, u.phone
      FROM providers p
      JOIN users u ON p.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (p.business_name LIKE ? OR u.location LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (category && category !== 'All') {
      if (category === 'Barbers') {
        query += ' AND p.category = ?';
        params.push('Barber');
      } else if (category === 'Salons') {
        query += ' AND p.category IN (?, ?)';
        params.push('Salon', 'Nails');
      } else {
        query += ' AND p.category = ?';
        params.push(category);
      }
    }

    query += ' ORDER BY p.rating DESC';

    const [providers] = await pool.query(query, params);

    // Get services and portfolio for all providers at once to prevent N+1 queries
    if (providers.length > 0) {
      const providerIds = providers.map(p => p.id);
      
      const [allServices] = await pool.query(
        'SELECT id, provider_id, name, price FROM services WHERE provider_id IN (?)',
        [providerIds]
      );

      const [allPortfolios] = await pool.query(
        'SELECT id, provider_id, media_type, media_url, description, service_id FROM portfolio_items WHERE provider_id IN (?)',
        [providerIds]
      );

      for (const provider of providers) {
        provider.services = allServices.filter(s => s.provider_id === provider.id);
        provider.portfolio = allPortfolios.filter(p => p.provider_id === provider.id);
      }
    }

    res.json(providers);
  } catch (err) {
    console.error('Get providers error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/providers/:id — single provider detail
router.get('/:id', async (req, res) => {
  try {
    const [providers] = await pool.query(
      `SELECT p.*, u.name as owner_name, u.initials, u.color, u.location, u.phone
       FROM providers p
       JOIN users u ON p.user_id = u.id
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (providers.length === 0) {
      return res.status(404).json({ error: 'Provider not found' });
    }

    const provider = providers[0];

    const [services] = await pool.query(
      'SELECT id, name, price FROM services WHERE provider_id = ?',
      [provider.id]
    );
    provider.services = services;

    const [portfolio] = await pool.query(
      'SELECT id, media_type, media_url, description, service_id FROM portfolio_items WHERE provider_id = ?',
      [provider.id]
    );
    provider.portfolio = portfolio;

    res.json(provider);
  } catch (err) {
    console.error('Get provider error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
