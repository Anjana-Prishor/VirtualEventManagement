const users = new Map();
const events = new Map();
const participants = new Map();

function resetStore() {
  users.clear();
  events.clear();
  participants.clear();
}

module.exports = { users, events, participants, resetStore };

