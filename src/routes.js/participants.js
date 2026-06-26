const express = require('express');
const crypto = require('crypto');
const { users, events, participants } = require('../dataStore');

const router = express.Router();

router.post('/:eventId/participants', (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  const event = events.get(req.params.eventId);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const user = users.get(userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const alreadyRegistered = Array.from(participants.values()).some(
    (p) => p.eventId === event.id && p.userId === userId
  );
  if (alreadyRegistered) {
    return res.status(409).json({ error: 'User already registered for this event' });
  }

  const participant = {
    id: crypto.randomUUID(),
    eventId: event.id,
    userId,
    status: 'registered',
    createdAt: new Date().toISOString(),
  };

  participants.set(participant.id, participant);
  res.status(201).json(participant);
});

router.get('/:eventId/participants', (req, res) => {
  const event = events.get(req.params.eventId);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const eventParticipants = Array.from(participants.values())
    .filter((p) => p.eventId === event.id)
    .map((p) => ({
      ...p,
      user: users.get(p.userId) || null,
    }));

  res.status(200).json(eventParticipants);
});

router.delete('/:eventId/participants/:participantId', (req, res) => {
  const event = events.get(req.params.eventId);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const participant = participants.get(req.params.participantId);
  if (!participant || participant.eventId !== event.id) {
    return res.status(404).json({ error: 'Participant not found' });
  }

  participants.delete(participant.id);
  res.status(200).json({ message: 'Participant removed from event' });
});

module.exports = router;
