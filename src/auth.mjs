// src/auth.mjs
import express from "express";
import bcrypt from "bcrypt";
import { User } from "./db.mjs";

const router = express.Router();
const MIN_PASSWORD_LENGTH = 8;
const INVALID_CREDENTIALS = "Invalid username or password.";

router.get("/signup", (req, res) => {
  res.render("signup");
});

router.post("/signup", async (req, res) => {
  const username = (req.body.username || "").trim();
  const email = (req.body.email || "").trim();
  const password = req.body.password || "";

  try {
    if (!username || !email || !password) {
      return res.status(400).render("signup", {
        error: "Username, email, and password are required.",
        username,
        email,
      });
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).render("signup", {
        error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
        username,
        email,
      });
    }

    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).render("signup", {
        error: "Username or email already in use. Please try again.",
        username,
        email,
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = new User({
      username,
      email,
      passwordHash,
      points: 0,
    });

    await newUser.save();
    console.log(`✅ New user registered: ${username}`);

    res.redirect("/signin");
  } catch (error) {
    console.error("Error during signup:", error);
    res.status(500).render("signup", {
      error: "Something went wrong. Please try again.",
      username,
      email,
    });
  }
});

router.get("/signin", (req, res) => {
  res.render("signin");
});

router.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Error destroying session:", err);
      return res.status(500).send("Error logging out.");
    }
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
});

router.post("/signin", async (req, res) => {
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";

  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).render("signin", {
        error: INVALID_CREDENTIALS,
        username,
      });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).render("signin", {
        error: INVALID_CREDENTIALS,
        username,
      });
    }

    req.session.regenerate((err) => {
      if (err) {
        console.error("Session regeneration failed:", err);
        return res.status(500).render("signin", {
          error: "Session error. Try again.",
          username,
        });
      }

      req.session.user = {
        _id: user._id,
        username: user.username,
        email: user.email,
      };

      console.log(`✅ ${username} successfully signed in`);

      req.session.save((saveErr) => {
        if (saveErr) {
          console.error("Session save failed:", saveErr);
          return res.status(500).render("signin", {
            error: "Session error. Try again.",
            username,
          });
        }
        res.redirect("/dashboard");
      });
    });
  } catch (error) {
    console.error("Error during signin:", error);
    res.status(500).render("signin", {
      error: "Something went wrong. Please try again.",
      username,
    });
  }
});

export default router;
