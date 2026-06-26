const express = require('express');
const usersRouter = require('./routes.js/users');
const eventsRouter = require('./routes.js/events');
const participantsRouter = require('./routes.js/participants');

const app = express();
app.use(express.json());

app.use('/users', usersRouter);
app.use('/events', eventsRouter);
app.use('/events', participantsRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

module.exports = app;

