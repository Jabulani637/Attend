const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/me', authMiddleware, async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, name, email, role, initials, color, phone, location, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    const user = users[0];
    if (user.role === 'provider') {
      const [pd] = await pool.query('SELECT * FROM providers WHERE user_id = ?', [user.id]);
      if (pd.length > 0) user.provider = pd[0];
    }
    const [bc] = await pool.query('SELECT COUNT(*) as count FROM bookings WHERE client_id = ?', [user.id]);
    user.bookingCount = bc[0].count;
    res.json(user);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

router.put('/me', authMiddleware, async (req, res) => {
  try {
    const { name, phone, location, business_name, category, status, avg_wait, address, description, logo_url, banner_url, weekday_open, weekday_close, weekend_open, weekend_close } = req.body;
    const updates = []; const params = [];
    if (name) {
      updates.push('name = ?'); params.push(name);
      updates.push('initials = ?'); params.push(name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2));
    }
    if (phone !== undefined) { updates.push('phone = ?'); params.push(phone); }
    if (location !== undefined) { updates.push('location = ?'); params.push(location); }
    
    // We can always attempt to update users if there's user-specific info
    if (updates.length > 0) {
      params.push(req.user.id);
      await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
    }

    if (req.user.role === 'provider' && (business_name || category || status || avg_wait || address !== undefined || description !== undefined || logo_url !== undefined || banner_url !== undefined || weekday_open || weekday_close || weekend_open || weekend_close)) {
      const pu = []; const pp = [];
      if (business_name) { pu.push('business_name = ?'); pp.push(business_name); }
      if (category) { pu.push('category = ?'); pp.push(category); }
      if (status) { pu.push('status = ?'); pp.push(status); }
      if (avg_wait) { pu.push('avg_wait = ?'); pp.push(avg_wait); }
      if (address !== undefined) { pu.push('address = ?'); pp.push(address); }
      if (description !== undefined) { pu.push('description = ?'); pp.push(description); }
      if (logo_url !== undefined) { pu.push('logo_url = ?'); pp.push(logo_url); }
      if (banner_url !== undefined) { pu.push('banner_url = ?'); pp.push(banner_url); }
      if (weekday_open) { pu.push('weekday_open = ?'); pp.push(weekday_open); }
      if (weekday_close) { pu.push('weekday_close = ?'); pp.push(weekday_close); }
      if (weekend_open) { pu.push('weekend_open = ?'); pp.push(weekend_open); }
      if (weekend_close) { pu.push('weekend_close = ?'); pp.push(weekend_close); }
      
      if (pu.length > 0) { 
        pp.push(req.user.id); 
        await pool.query(`UPDATE providers SET ${pu.join(', ')} WHERE user_id = ?`, pp); 
      }
    }
    
    if (updates.length === 0 && (!business_name && !category && !status && !avg_wait && address === undefined && description === undefined && logo_url === undefined && banner_url === undefined && !weekday_open && !weekday_close && !weekend_open && !weekend_close)) {
      return res.status(400).json({ error: 'Nothing to update' });
    }

    res.json({ message: 'Profile updated' });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

router.put('/me/password', authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Both passwords required' });
    const [users] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const valid = await bcrypt.compare(currentPassword, users[0].password);
    if (!valid) return res.status(401).json({ error: 'Current password is incorrect' });
    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);
    res.json({ message: 'Password changed' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

router.delete('/me', authMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = ?', [req.user.id]);
    res.json({ message: 'Account deleted' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

module.exports = router;
