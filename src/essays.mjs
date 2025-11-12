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
  try {
    if (!req.session.user) {
      return res.redirect("/signin");
    }

    const userId = req.session.user._id;

    // ✅ Count essays by visibility
    const myEssaysCount = await Essay.countDocuments({ author: userId });
    const sharedEssaysCount = await Essay.countDocuments({
      author: userId,
      visibility: "shared",
    });
    const publicEssaysCount = await Essay.countDocuments({
      author: userId,
      visibility: "public",
    });

    // ✅ Build a readable “recent activity” message
    const lastEssay = await Essay.findOne({ author: userId })
      .sort({ updatedAt: -1 })
      .select("title visibility updatedAt");

    let recentActivity = null;
    if (lastEssay) {
      recentActivity = `Last updated "${lastEssay.title}" (${lastEssay.visibility})`;
    }

    res.render("dashboard", {
      user: req.session.user,
      myEssaysCount,
      sharedEssaysCount,
      publicEssaysCount,
      recentActivity,
    });
  } catch (err) {
    console.error("Error loading dashboard:", err);
    res.status(500).send("Error loading dashboard");
  }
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
    const { essayId, visibility, users } = req.body;
    const currentUser = req.session.user;

    if (!currentUser) {
      return res.redirect("/signin");
    }

    // ✅ Only the author can update visibility of their essay
    const essay = await Essay.findOne({ _id: essayId, author: currentUser._id });
    if (!essay) {
      return res.status(403).send("You can only share your own essays.");
    }

    // ✅ Handle visibility
    if (visibility === "public") {
      essay.visibility = "public";
      essay.allowedViewers = []; // no specific viewers
    } 
    else if (visibility === "shared") {
      essay.visibility = "shared";

      if (users && users.trim() !== "") {
        // Convert comma-separated usernames into array
        const usernames = users.split(",").map((u) => u.trim());

        // Fetch corresponding User IDs
        const sharedUsers = await User.find({ username: { $in: usernames } });

        essay.allowedViewers = sharedUsers.map((u) => u._id);
      }
    } 
    else {
      essay.visibility = "private";
      essay.allowedViewers = [];
    }

    await essay.save();

    console.log(
      `✅ Essay "${essay.title}" set to ${essay.visibility} by ${currentUser.username}`
    );

    // ✅ Redirect user back to dashboard after sharing
    res.redirect("/dashboard");
  } catch (err) {
    console.error("Error sharing essay:", err);
    res.status(500).send("Error sharing essay");
  }
});


//Shared essays — visible only if user is in allowedViewers
router.get("/essays/shared", async (req, res) => {
  try {
    if (!req.session.user) return res.redirect("/signin");

    const essays = await Essay.find({
      allowedViewers: req.session.user._id,
      visibility: "shared",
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
