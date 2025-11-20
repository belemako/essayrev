// src/auth.mjs
import express from "express";
import bcrypt from "bcrypt";
import { User, Essay } from "./db.mjs";

const router = express.Router();


router.get("/signup", (req, res) => {
  res.render("signup");
});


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
  const { username, password } = req.body;

  try {
    // Find user
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(400).send("User not found.");
    }

    // Validate password
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).send("Incorrect password.");
    }

    req.session.regenerate((err) => {
      if (err) {
        console.error("Session regeneration failed:", err);
        return res.status(500).send("Session error. Try again.");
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
          return res.status(500).send("Session error. Try again.");
        }
        res.redirect("/dashboard");
      });
    });
  } catch (error) {
    console.error("Error during signin:", error);
    res.status(500).send("Internal Server Error");
  }
});




export default router;
