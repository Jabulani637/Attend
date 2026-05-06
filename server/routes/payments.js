const express = require('express');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// POST /api/payments/create-checkout-session
router.post('/create-checkout-session', authMiddleware, async (req, res) => {
  try {
    const { booking_id, amount, service_name } = req.body;

    if (!booking_id || !amount) {
      return res.status(400).json({ error: 'Booking ID and amount are required' });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'zar',
            product_data: {
              name: service_name || 'Booking Service',
            },
            unit_amount: Math.round(amount * 100), // Stripe expects cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/payments?success=true`,
      cancel_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/payments?canceled=true`,
      metadata: {
        booking_id: booking_id.toString(),
      },
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Stripe checkout error:', err);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// POST /api/payments — record a payment
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { booking_id, amount, method } = req.body;

    if (!booking_id || !amount) {
      return res.status(400).json({ error: 'Booking ID and amount are required' });
    }

    const [result] = await pool.query(
      'INSERT INTO payments (booking_id, amount, method, status, paid_at) VALUES (?, ?, ?, ?, NOW())',
      [booking_id, amount, method || 'cash', 'paid']
    );

    // Mark booking as confirmed
    await pool.query('UPDATE bookings SET status = ? WHERE id = ?', ['confirmed', booking_id]);

    res.status(201).json({
      id: result.insertId,
      booking_id,
      amount,
      method: method || 'cash',
      status: 'paid'
    });
  } catch (err) {
    console.error('Create payment error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/payments — get user's payments
router.get('/', authMiddleware, async (req, res) => {
  try {
    let query;
    const params = [req.user.id];

    if (req.user.role === 'provider') {
      query = `
        SELECT pay.*, b.notes, s.name as service_name,
               p.business_name as provider_name,
               u.name as client_name
        FROM payments pay
        JOIN bookings b ON pay.booking_id = b.id
        JOIN services s ON b.service_id = s.id
        JOIN providers p ON b.provider_id = p.id
        JOIN users u ON b.client_id = u.id
        WHERE p.user_id = ?
        ORDER BY pay.created_at DESC
      `;
    } else {
      query = `
        SELECT pay.*, b.notes, s.name as service_name,
               p.business_name as provider_name
        FROM payments pay
        JOIN bookings b ON pay.booking_id = b.id
        JOIN services s ON b.service_id = s.id
        JOIN providers p ON b.provider_id = p.id
        WHERE b.client_id = ?
        ORDER BY pay.created_at DESC
      `;
    }

    const [payments] = await pool.query(query, params);
    res.json(payments);
  } catch (err) {
    console.error('Get payments error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
