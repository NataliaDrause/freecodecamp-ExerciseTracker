import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Exercise
const exerciseSchema = new mongoose.Schema({
  description: { type: String, required: true },
  duration: { type: Number, required: true },
  date: { type: Date, required: true },
});

// USER
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  exercises: [exerciseSchema],
});

let User = mongoose.model('User', userSchema);

export const findUserByUsername = async (username) => {
  try {
    const data = await User.findOne({ username });
    return data;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const findUserById = async (_id) => {
  try {
    const data = await User.findOne({ _id });
    return data;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const createNewUser = async (username) => {
  try {
    let user = new User({
      username,
    });
    const data = await user.save();
    return data;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const getAllUsers = async () => {
  try {
    const data = await User.find().select({ __v: 0 });
    return data;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

export const saveExercise = async (exData) => {
  try {
    const { _id, description, duration, date } = exData;
    // Build the exercise object
    const exercise = {
      description,
      duration,
      date: date ? new Date(date) : new Date(),
    };
    const data = await User.findOneAndUpdate(
      { _id },
      { $push: { exercises: exercise } },
      { new: true }
    );
    return data;
  } catch (err) {
    console.error(err);
    throw err;
  }
};

// // Exercise
// const exerciseSchema = new mongoose.Schema({
//   username: {
//     type: String,
//     required: true,
//   },
//   description: String,
//   duration: Number,
//   date: String,
// });

// let Exercise = mongoose.model('Exercise', exerciseSchema);

// export const createNewExercise = async (exData) => {
//   try {
//     let exercise = new Exercise(exData);
//     const data = await exercise.save();
//     return data;
//   } catch (err) {
//     console.error(err);
//     throw err;
//   }
// };
