# Virtual Event Management Backend

A simple Node.js and Express backend for managing virtual events, user registration, event scheduling, and participant registration.

## Features

- User registration and login
- JWT-based authentication
- Organizer-only event creation, update, and deletion
- Participant registration for events
- In-memory storage (no database required)
- Email notification stub for registration confirmations

## Tech Stack

- Node.js
- Express
- JSON Web Tokens (JWT)
- bcrypt
- Jest + Supertest

## Getting Started

### Prerequisites

- Node.js 18+ recommended
- npm

### Install dependencies

```bash
npm install
```

### Optional environment variables

The app works without an environment file, but you can optionally create a `.env` file by copying the example below.

```bash
cp .env.example .env
```

Supported variables:
- `PORT` - server port (defaults to `3000`)
- `JWT_SECRET` - secret used for signing JWTs (defaults to `secret-key`)

### Run the server

```bash
npm start
```

The API will be available at:
- http://localhost:3000/

### Run tests

```bash
npm test
```

## API Endpoints

### Authentication

- `POST /register`
- `POST /login`

### Events

- `GET /events`
- `POST /events`
- `GET /events/:id`
- `PUT /events/:id`
- `DELETE /events/:id`

### Participants

- `POST /events/:eventId/register`
- `POST /events/:eventId/participants`
- `GET /events/:eventId/participants`
- `DELETE /events/:eventId/participants/:participantId`

## Notes

- This project uses in-memory storage, so all data is reset when the server restarts.
- The email sending flow is currently a stub and logs messages to the console.
