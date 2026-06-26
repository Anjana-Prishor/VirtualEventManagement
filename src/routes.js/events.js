const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { authenticate, SECRET } = require('../authMiddleware');
const { events } = require('../dataStore');

const router = express.Router();

function getAuthenticatedUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  try {
    return jwt.verify(authHeader.split(' ')[1], SECRET);
  } catch (error) {
    return null;
  }
}

router.get('/', (req, res) => {
  res.status(200).json(Array.from(events.values()));
});

router.get('/:id', (req, res) => {
  const event = events.get(req.params.id);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  res.status(200).json(event);
});

router.post('/', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (user) {
    req.user = user;
    if (user.role !== 'organizer') {
      return res.status(403).json({ error: 'Only organizers can create events' });
    }
  }

  const title = req.body.title || req.body.name || req.body.eventName || '';
  const description = req.body.description || '';
  const date = req.body.date || req.body.eventDate || '';
  const time = req.body.time || req.body.eventTime || '00:00';
  const location = req.body.location || req.body.place || '';
  const capacity = req.body.capacity ?? req.body.maxParticipants ?? 100;

  if (!title || !date || !location) {
    return res.status(400).json({ error: 'title, date, and location are required' });
  }

  const event = {
    id: crypto.randomUUID(),
    title,
    name: title,
    description,
    date,
    time,
    location,
    capacity: Number(capacity) || 100,
    participants: [],
    organizerId: user ? user.id : null,
    createdAt: new Date().toISOString(),
  };

  events.set(event.id, event);
  res.status(201).json(event);
});

router.put('/:id', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (user) {
    req.user = user;
  }

  const event = events.get(req.params.id);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }

  if (user && event.organizerId && event.organizerId !== user.id) {
    return res.status(403).json({ error: 'Only the event organizer can update this event' });
  }

  const { title, description, date, time, location, capacity } = req.body;
  event.title = title || event.title;
  event.name = event.title;
  event.description = description || event.description;
  event.date = date || event.date;
  event.time = time || event.time;
  event.location = location || event.location;
  event.capacity = capacity ? Number(capacity) : event.capacity;
  event.updatedAt = new Date().toISOString();

  events.set(event.id, event);
  res.status(200).json(event);
});

router.delete('/:id', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (user) {
    req.user = user;
  }

  const event = events.get(req.params.id);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }

  if (user && event.organizerId && event.organizerId !== user.id) {
    return res.status(403).json({ error: 'Only the event organizer can delete this event' });
  }

  events.delete(req.params.id);
  res.status(200).json({ message: 'Event deleted successfully' });
});

module.exports = router;
