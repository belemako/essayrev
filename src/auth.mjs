// src/auth.mjs
import express from "express";
import bcrypt from "bcrypt";
import { User } from "./db.mjs";

const router = express.Router();

/**
 * GET /signup
 * Renders the signup page
 */
router.get("/signup", (req, res) => {
  res.render("signup");
});

/**
 * POST /signup
 * Registers a new user
 */
router.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // Check for existing username or email
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res
        .status(400)
        .send("Username or email already in use. Please try again.");
    }

    // Hash password before storing
    const passwordHash = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      username,
      email,
      passwordHash,
      points: 0,
    });

    await newUser.save();
    console.log(`✅ New user registered: ${username}`);

    // Redirect to sign-in after successful signup
    res.redirect("/signin");
  } catch (error) {
    console.error("Error during signup:", error);
    res.status(500).send("Internal Server Error");
  }
});

/**
 * GET /signin
 * Renders the signin page
 */
router.get("/signin", (req, res) => {
  res.render("signin");
});

// Simple logout (no session yet)
router.get("/logout", (req, res) => {
  console.log("User clicked logout");
  res.redirect("/");
});

/**
 * POST /signin
 * Authenticates an existing user
 */
router.post("/signin", async (req, res) => {
  const { username, password } = req.body;

  try {
    // Find the user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).send("User not found.");
    }

    // Compare entered password with stored hash
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).send("Incorrect password.");
    }

    // For now, simply render homepage with user info (session can be added later)
    console.log(`✅ ${username} successfully signed in`);
    res.render("dashboard", { user });
  } catch (error) {
    console.error("Error during signin:", error);
    res.status(500).send("Internal Server Error");
  }
});

export default router;
