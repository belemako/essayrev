//src/db.mjs
import mongoose from "mongoose";

// Connect to MongoDB
const DB_URI = process.env.DSN;

mongoose.connect(DB_URI)
  .then(() => console.log(`Connected to MongoDB: ${DB_URI}`))
  .catch(err => console.error("MongoDB connection error:", err));

const { Schema } = mongoose;

// USER SCHEMA
// Each user can write multiple essays and reviews.
// Points are gained for reviewing others’ essays.
const UserSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  points: {
    type: Number,
    default: 0 // increases when user reviews an essay
  }
}, { timestamps: true });

// ESSAY SCHEMA
// Each essay belongs to one author (User).
// Visibility: "public", "private" or "shared".
// If shared, includes a list of allowedViewers with permission level.
// avgRating is computed from related Review docs.
const EssaySchema = new Schema({
  author: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  visibility: {
    type: String,
    enum: ["public", "private", "shared"],
    default: "private"
  },
  allowedViewers: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: "User"
    },
    permission: {
      type: String,
      enum: ["view", "comment", "edit"],
      default: "view"
    }
  }],
  publicPermission: {
    type: String,
    enum: ["view", "comment", "edit"],
    default: "view"
  },
  avgRating: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// REVIEW SCHEMA
// Each review references both an essay and a reviewer.
// When a new review is created, avgRating of the essay can be recalculated.
const ReviewSchema = new Schema({
  essay: {
    type: Schema.Types.ObjectId,
    ref: "Essay",
    required: true
  },
  reviewer: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  comment: {
    type: String,
    trim: true
  }
}, { timestamps: true });

// MODEL EXPORTS
export const User = mongoose.model("User", UserSchema);
export const Essay = mongoose.model("Essay", EssaySchema);
export const Review = mongoose.model("Review", ReviewSchema);

// Utility to close connection
export function closeDB() {
  mongoose.connection.close();
}
