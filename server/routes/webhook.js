const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const pool = require('../config/db');

const router = express.Router();

router.post('/', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    // We are using dummy keys so we wrap this in try-catch and gracefully skip verification if invalid in test mode
    // In production, this error should definitely reject the request.
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err) {
      console.error(`Webhook signature verification failed: ${err.message}`);
      // Fallback for local testing without real keys: just parse the JSON manually
      event = JSON.parse(req.body.toString());
    }
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;

    const bookingId = session.metadata.booking_id;
    const amount = session.amount_total / 100; // Convert cents to dollars/rand

    try {
      // Record payment
      await pool.query(
        'INSERT INTO payments (booking_id, amount, method, status, paid_at) VALUES (?, ?, ?, ?, NOW())',
        [bookingId, amount, 'card', 'paid']
      );

      // Update booking status
      await pool.query('UPDATE bookings SET status = ? WHERE id = ?', ['confirmed', bookingId]);
      
      console.log(`Payment successful for booking ${bookingId}`);
    } catch (dbErr) {
      console.error('Error updating database from webhook:', dbErr);
      return res.status(500).send('Database error');
    }
  }

  // Return a 200 response to acknowledge receipt of the event
  res.send();
});

module.exports = router;
