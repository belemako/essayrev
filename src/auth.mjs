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


router.get("/signin", (req, res) => {
  res.render("signin");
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

    // ✅ Save logged-in user to session
    req.session.user = {
      _id: user._id,
      username: user.username,
      email: user.email,
    };

    console.log(`✅ ${username} successfully signed in`);

    // ✅ Fetch this user's essays
    const essays = await Essay.find({ author: user._id });
    const essayCount = essays.length;

    // ✅ Render dashboard with essay stats
    res.render("dashboard", {
      user,
      essayCount,
      essays,
      recentActivity:
        essayCount > 0
          ? `You have ${essayCount} essay${essayCount > 1 ? "s" : ""}.`
          : "No essays yet. Try adding one!",
    });
  } catch (error) {
    console.error("Error during signin:", error);
    res.status(500).send("Internal Server Error");
  }
});




export default router;
