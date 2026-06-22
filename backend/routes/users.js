const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');

const db = getDatabase();

// Get user profile
router.get('/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT id, email, name, created_at FROM users WHERE id = ?', [id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  });
});

// Update user profile
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;

  db.run(
    'UPDATE users SET name = ?, email = ? WHERE id = ?',
    [name, email, id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.json({ message: 'User updated successfully' });
    }
  );
});

module.exports = router;
