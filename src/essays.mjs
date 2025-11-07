// src/essays.mjs
import express from "express";
import { Essay} from "./db.mjs";

const router = express.Router();

// Render "Add Essay" page
router.get("/essays/add", (req, res) => {
  res.render("add-essay");
});

// Handle essay creation
router.post("/add-essay", async (req, res) => {
  try {
    const { title, content } = req.body;
    const user = res.locals.user; // now always available

    if (!user) {
      return res.redirect("/signin");
    }

    const essay = new Essay({
      author: user._id,
      title,
      content,
    });
    await essay.save();

    res.render("add-essay", {
      message: `Essay "${title}" added successfully!`,
      user
    });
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


export default router;
