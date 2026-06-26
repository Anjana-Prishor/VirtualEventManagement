const express = require('express');
const crypto = require('crypto');
const { users } = require('../dataStore');

const router = express.Router();

router.post('/', (req, res) => {
  const { name, email, role = 'attendee' } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const emailTaken = Array.from(users.values()).some((existing) => existing.email === email);
  if (emailTaken) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    role,
    createdAt: new Date().toISOString(),
  };

  users.set(user.id, user);
  res.status(201).json(user);
});

router.get('/:id', (req, res) => {
  const user = users.get(req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.status(200).json(user);
});

module.exports = router;
