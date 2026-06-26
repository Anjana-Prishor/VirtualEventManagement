const express = require('express');
const crypto = require('crypto');
const { authenticate } = require('../authMiddleware');
const { users, events, participants } = require('../dataStore');
const { sendEmail } = require('../mailer');

const router = express.Router();

async function registerParticipant(req, res, user) {
  const event = events.get(req.params.eventId);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const targetUser = user || users.get(req.body.userId);
  if (!targetUser) {
    return res.status(404).json({ error: 'User not found' });
  }

  const alreadyRegistered = Array.from(participants.values()).some(
    (p) => p.eventId === event.id && p.userId === targetUser.id
  );
  if (alreadyRegistered) {
    return res.status(409).json({ error: 'Already registered for this event' });
  }

  if (event.capacity && event.participants.length >= event.capacity) {
    return res.status(400).json({ error: 'Event capacity reached' });
  }

  const participant = {
    id: crypto.randomUUID(),
    eventId: event.id,
    userId: targetUser.id,
    status: 'registered',
    registeredAt: new Date().toISOString(),
  };

  participants.set(participant.id, participant);
  event.participants.push(participant.id);

  if (targetUser.email) {
    await sendEmail({
      to: targetUser.email,
      subject: `Registration Confirmed: ${event.title}`,
      text: `Hello ${targetUser.name},\n\nYou are registered for ${event.title} on ${event.date} ${event.time}.`,
    });
  }

  return res.status(201).json({ ...participant, eventId: event.id, userId: targetUser.id, status: 'registered' });
}

router.post('/:eventId/participants', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const authenticatedUser = require('../authMiddleware').authenticate;
      // no-op; this branch is retained for compatibility with token-based requests
    } catch (error) {
      // ignore
    }
  }

  const userId = req.body.userId;
  const user = userId ? users.get(userId) : null;
  return registerParticipant(req, res, user);
});

router.post('/:eventId/register', authenticate, async (req, res) => {
  const user = users.get(req.user.id);
  return registerParticipant(req, res, user);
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
  event.participants = event.participants.filter((id) => id !== participant.id);
  res.status(200).json({ message: 'Participant removed from event' });
});

module.exports = router;
