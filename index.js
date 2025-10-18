import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import {
  createNewUser,
  findUserByUsername,
  getAllUsers,
  getExercisesLog,
  saveExercise,
} from './services.js';
import { fileURLToPath } from 'url';
import path from 'path';

const app = express();
dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.static('public'));
// add body parser middleware
app.use(bodyParser.urlencoded({ extended: false }));

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

// Create new user
app.post('/api/users', async (req, res) => {
  const username = req.body.username.trim();
  try {
    // Check if user exists
    let user = await findUserByUsername(username);
    // If not found, create one
    if (!user) {
      user = await createNewUser(username);
    }
    return res.json({ username: user.username, _id: user._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get a user
app.get('/api/users', async (req, res) => {
  let users = await getAllUsers();
  return res.json(users);
});

// Post an Exercise
app.post('/api/users/:_id/exercises', async (req, res) => {
  const description = req.body.description.trim();
  const duration = req.body.duration.trim();
  const date = req.body?.date;
  const userId = req.params._id;

  try {
    const exData = {
      _id: userId,
      description,
      duration: Number(duration),
      date,
    };
    // Check if user exists
    let user = await saveExercise(exData);
    if (!user) {
      res.status(404).json({ error: 'No user found' });
    }
    const addedExercise = user.exercises[user.exercises.length - 1];
    return res.json({
      username: user.username,
      description: addedExercise.description,
      duration: addedExercise.duration,
      date: new Date(addedExercise.date).toDateString(),
      _id: user._id,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get exercises logs
app.get('/api/users/:_id/logs', async (req, res) => {
  const { from, to, limit } = req.query;
  const _id = req.params._id;
  try {
    const user = await getExercisesLog(_id);
    if (!user) {
      res.status(404).json({ error: 'No user found' });
    }

    let log = user.exercises || [];

    // Filter by date range
    if (from || to) {
      const fromDate = from ? new Date(from) : new Date(0); // earliest possible
      const toDate = to ? new Date(to) : new Date(); // now

      log = log.filter((ex) => {
        const exDate = new Date(ex.date);
        return exDate >= fromDate && exDate <= toDate;
      });
    }

    // Apply limit
    if (limit) {
      log = log.slice(0, parseInt(limit));
    }

    return res.json({
      username: user.username,
      count: user.exercises?.length || 0,
      _id: user._id,
      log,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});
