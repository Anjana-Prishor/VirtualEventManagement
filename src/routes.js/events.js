const express = require('express');
const crypto = require('crypto');
const { events } = require('../dataStore');

const router = express.Router();

router.post('/', (req, res) => {
  const { name, date, location } = req.body;
  if (!name || !date || !location) {
    return res.status(400).json({ error: 'Name, date, and location are required' });
  }

  const event = {
    id: crypto.randomUUID(),
    name,
    date,
    location,
    createdAt: new Date().toISOString(),
  };

  events.set(event.id, event);
  res.status(201).json(event);
});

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

router.put('/:id', (req, res) => {
  const event = events.get(req.params.id);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }

  event.name = req.body.name || event.name;
  event.date = req.body.date || event.date;
  event.location = req.body.location || event.location;
  event.updatedAt = new Date().toISOString();

  events.set(event.id, event);
  res.status(200).json(event);
});

router.delete('/:id', (req, res) => {
  if (!events.has(req.params.id)) {
    return res.status(404).json({ error: 'Event not found' });
  }

  events.delete(req.params.id);
  res.status(200).json({ message: 'Event deleted successfully' });
});

module.exports = router;
