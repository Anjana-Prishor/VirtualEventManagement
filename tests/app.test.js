const request = require('supertest');
const app = require('../src/index');
const { resetStore } = require('../src/dataStore');

beforeEach(() => {
  resetStore();
});

describe('Virtual event backend', () => {
  test('creates a user and returns it', async () => {
    const response = await request(app)
      .post('/users')
      .send({ name: 'Alice', email: 'alice@example.com', role: 'attendee' });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ name: 'Alice', email: 'alice@example.com', role: 'attendee' });
    expect(response.body.id).toBeDefined();
  });

  test('creates an event and returns it', async () => {
    const response = await request(app)
      .post('/events')
      .send({ name: 'Demo Day', date: '2026-06-30', location: 'Online' });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ name: 'Demo Day', date: '2026-06-30', location: 'Online' });
    expect(response.body.id).toBeDefined();
  });

  test('registers a participant for an event', async () => {
    const userResponse = await request(app)
      .post('/users')
      .send({ name: 'Bob', email: 'bob@example.com', role: 'attendee' });
    const userId = userResponse.body.id;

    const eventResponse = await request(app)
      .post('/events')
      .send({ name: 'Workshop', date: '2026-07-05', location: 'Zoom' });
    const eventId = eventResponse.body.id;

    const participantResponse = await request(app)
      .post(`/events/${eventId}/participants`)
      .send({ userId });

    expect(participantResponse.status).toBe(201);
    expect(participantResponse.body).toMatchObject({ eventId, userId, status: 'registered' });
  });
});
