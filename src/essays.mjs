// src/essays.mjs
import express from "express";
import {User, Essay} from "./db.mjs";

const router = express.Router();

// Render "Add Essay" page
router.get("/essays/add", (req, res) => {
  res.render("add-essay");
});

// Handle essay creation
router.post("/add-essay", async (req, res) => {
  try {
    const { title, content } = req.body;

    // ✅ Ensure user is logged in
    const user = req.session.user;
    if (!user) {
      return res.render("signin", { error: "Please sign in first." });
    }

    // ✅ Always create essays as private initially
    const essay = new Essay({
      author: user._id,
      title,
      content,
      visibility: "private",  // enforce privacy
      allowedViewers: []      // no viewers until shared
    });

    await essay.save();

    console.log(`✅ Essay "${title}" created as private by ${user.username}`);

    // ✅ Redirect to dashboard or My Essays
    res.redirect("/essays/my");
  } catch (err) {
    console.error("Error adding essay:", err);
    res.status(500).send("Error adding essay.");
  }
});




router.get("/dashboard", async (req, res) => {
  const user = res.locals.user;
  if (!user) return res.redirect("/signin");

  const essays = await Essay.find({ author: user._id });
  const essayCount = essays.length;

  res.render("dashboard", {
    user,
    essays,
    essayCount,
    recentActivity: essayCount > 0
      ? `You have ${essayCount} essay${essayCount > 1 ? "s" : ""}.`
      : "No essays yet. Try adding one!",
  });
});


router.get("/essays/my", async (req, res) => {
  const user = res.locals.user;
  if (!user) return res.redirect("/signin");

  const essays = await Essay.find({ author: user._id }).sort({ createdAt: -1 });
  res.render("my-essays", { essays, user });
});


router.post("/essays/delete/:id", async (req, res) => {
  const user = res.locals.user;
  if (!user) return res.redirect("/signin");

  await Essay.deleteOne({ _id: req.params.id, author: user._id });
  res.redirect("/essays/my");
});


router.get("/essays/edit/:id", async (req, res) => {
  const user = res.locals.user;
  if (!user) return res.redirect("/signin");

  const essay = await Essay.findOne({ _id: req.params.id, author: user._id });
  if (!essay) return res.status(404).send("Essay not found.");
  res.render("edit-essay", { essay });
});


router.post("/essays/edit/:id", async (req, res) => {
  const user = res.locals.user;
  if (!user) return res.redirect("/signin");

  const { title, content } = req.body;
  await Essay.updateOne(
    { _id: req.params.id, author: user._id },
    { title, content }
  );
  res.redirect("/essays/my");
});

router.get("/essays/share/:id", async (req, res) => {
  try {
    if (!req.session.user) return res.redirect("/signin");

    const essay = await Essay.findOne({
      _id: req.params.id,
      author: req.session.user._id,
    });

    if (!essay) return res.status(404).send("Essay not found or unauthorized");

    res.render("share", { user: req.session.user, essays: [essay] });
  } catch (err) {
    console.error("Error loading share form:", err);
    res.status(500).send("Error loading share form");
  }
});


// Handle share submission
router.post("/essays/share", async (req, res) => {
  try {
    if (!req.session.user) return res.redirect("/signin");

    const { essayId, visibility, users } = req.body;
    const essay = await Essay.findById(essayId);

    if (!essay) return res.status(404).send("Essay not found");

    if (essay.author.toString() !== req.session.user._id.toString()) {
      return res.status(403).send("Unauthorized");
    }

    if (visibility === "public") {
      essay.visibility = "public";
      essay.allowedViewers = [];
    } else if (visibility === "shared") {
      const usernames = users.split(",").map(u => u.trim()).filter(Boolean);
      const allowed = await User.find({ username: { $in: usernames } });
      essay.visibility = "private";
      essay.allowedViewers = allowed.map(u => u._id);
    } else {
      essay.visibility = "private";
      essay.allowedViewers = [];
    }

    await essay.save();

    res.render("share", {
      message: `Essay "${essay.title}" shared successfully!`,
      essays: await Essay.find({ author: req.session.user._id }),
      user: req.session.user,
    });
  } catch (err) {
    console.error("Error sharing essay:", err);
    res.status(500).send("Error sharing essay.");
  }
});

//Shared essays — visible only if user is in allowedViewers
router.get("/essays/shared", async (req, res) => {
  try {
    if (!req.session.user) return res.redirect("/signin");

    const essays = await Essay.find({
      allowedViewers: req.session.user._id,
      visibility: "private",
    }).populate("author", "username");

    res.render("shared-essays", { user: req.session.user, essays });
  } catch (err) {
    console.error("Error loading shared essays:", err);
    res.status(500).send("Error loading shared essays");
  }
});


// Public essays — visible to everyone
router.get("/essays/public", async (req, res) => {
  try {
    const essays = await Essay.find({ visibility: "public" }).populate("author", "username");

    res.render("public-essays", { user: req.session.user, essays });
  } catch (err) {
    console.error("Error loading public essays:", err);
    res.status(500).send("Error loading public essays");
  }
});

export default router;
