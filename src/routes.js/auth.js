const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { users } = require('../dataStore');
const { sendEmail } = require('../mailer');
const { SECRET } = require('../authMiddleware');

const router = express.Router();
const validRoles = ['attendee', 'organizer'];

router.post('/register', async (req, res) => {
  const { name, email, password, role = 'attendee' } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }

  if (!validRoles.includes(role)) {
    return res.status(400).json({ error: 'Role must be attendee or organizer' });
  }

  const existing = Array.from(users.values()).find((u) => u.email === email);
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    role,
    password: hashedPassword,
    createdAt: new Date().toISOString(),
  };

  users.set(user.id, user);

  await sendEmail({
    to: email,
    subject: 'Welcome to Virtual Event Management',
    text: `Hello ${name},\n\nYour account has been created successfully.`,
  });

  res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = Array.from(users.values()).find((u) => u.email === email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '2h' });

  res.json({ token });
});

module.exports = router;
