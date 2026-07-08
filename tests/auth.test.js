const request = require('supertest');
const app = require('../src/index');
const { resetStore } = require('../src/dataStore');

beforeEach(() => {
  resetStore();
});

describe('Authentication', () => {
  test('registers a new user and returns user data', async () => {
    const response = await request(app)
      .post('/register')
      .send({ name: 'Alice', email: 'alice@example.com', password: 'password123', role: 'attendee' });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ name: 'Alice', email: 'alice@example.com', role: 'attendee' });
    expect(response.body.id).toBeDefined();
  });

  test('logs in and returns a JWT token', async () => {
    await request(app)
      .post('/register')
      .send({ name: 'Bob', email: 'bob@example.com', password: 'password123', role: 'attendee' });

    const loginResponse = await request(app)
      .post('/login')
      .send({ email: 'bob@example.com', password: 'password123' });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.token).toBeDefined();
  });
});
