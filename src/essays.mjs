// src/essays.mjs
import express from "express";
import {User, Essay, Review} from "./db.mjs";

const router = express.Router();

function recordActivity(req, message) {
  if (req.activityTracker) {
    req.activityTracker.add(message);
    return;
  }

  if (!req.session.activities) req.session.activities = [];
  req.session.activities.unshift({
    message,
    timestamp: new Date().toLocaleString(),
  });
  req.session.activities = req.session.activities.slice(0, 5);
}

// Render "Add Essay" page
router.get("/essays/add", (req, res) => {
  res.render("add-essay");
});

// Handle essay creation
router.post("/add-essay", async (req, res) => {
  try {
    const title = (req.body.title || "").trim();
    const content = (req.body.content || "").trim();

    const user = req.session.user;
    if (!user) {
      return res.render("signin", { error: "Please sign in first." });
    }

    if (!title || !content) {
      return res.status(400).render("add-essay", {
        error: "Title and content are required.",
        title,
        content,
      });
    }

    const essay = new Essay({
      author: user._id,
      title,
      content,
      visibility: "private",
      allowedViewers: [],
    });

    await essay.save();

    console.log(`✅ Essay "${title}" created as private by ${user.username}`);
    recordActivity(req, `Added essay "${title}"`);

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

    const dbUser = await User.findById(userId).select("points username email");
    const points = dbUser?.points ?? 0;
    const pointsProgress = Math.min(100, Math.max(0, points * 2));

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

    res.render("dashboard", {
      user: {
        ...req.session.user,
        points
      },
      pointsProgress,
      myEssaysCount,
      sharedEssaysCount,
      publicEssaysCount,
      recentActivities: req.session.activities || [],
    });
  } catch (err) {
    console.error("Error loading dashboard:", err);
    res.status(500).send("Error loading dashboard");
  }
});




router.get("/essays/my", async (req, res) => {
  const user = res.locals.user;
  if (!user) return res.redirect("/signin");

  const essays = await Essay.find({ author: user._id })
    .sort({ createdAt: -1 })
    .lean();

  const essayIds = essays.map((essay) => essay._id);
  const reviews = essayIds.length
    ? await Review.find({ essay: { $in: essayIds } })
        .populate("reviewer", "username")
        .lean()
    : [];

  const reviewsByEssay = reviews.reduce((acc, review) => {
    const key = review.essay.toString();
    acc[key] = acc[key] || [];
    acc[key].push(review);
    return acc;
  }, {});

  const essaysWithReviews = essays.map((essay) => ({
    ...essay,
    reviews: reviewsByEssay[essay._id.toString()] || []
  }));

  res.render("my-essays", { essays: essaysWithReviews, user });
});


router.post("/essays/delete/:id", async (req, res) => {
  const user = res.locals.user;
  if (!user) return res.redirect("/signin");

  await Essay.deleteOne({ _id: req.params.id, author: user._id });
  recordActivity(req, "Deleted an essay");
  res.redirect("/essays/my");
});


router.get("/essays/edit/:id", async (req, res) => {
  const user = res.locals.user;
  if (!user) return res.redirect("/signin");

  const essay = await Essay.findById(req.params.id);
  if (!essay) return res.status(404).send("Essay not found.");

  const viewer = essay.allowedViewers.find(
    (v) => v.user.toString() === user._id.toString()
  );
  const canEdit =
    essay.author.toString() === user._id.toString() ||
    viewer?.permission === "edit" ||
    (essay.visibility === "public" && essay.publicPermission === "edit");
  if (!canEdit) return res.status(403).send("Not allowed to edit this essay.");

  res.render("edit-essay", { essay });
});


router.post("/essays/edit/:id", async (req, res) => {
  const user = res.locals.user;
  if (!user) return res.redirect("/signin");

  const title = (req.body.title || "").trim();
  const content = (req.body.content || "").trim();
  const essay = await Essay.findById(req.params.id);
  if (!essay) return res.status(404).send("Essay not found.");

  const viewer = essay.allowedViewers.find(
    (v) => v.user.toString() === user._id.toString()
  );
  const canEdit =
    essay.author.toString() === user._id.toString() ||
    viewer?.permission === "edit" ||
    (essay.visibility === "public" && essay.publicPermission === "edit");
  if (!canEdit) return res.status(403).send("Not allowed to edit this essay.");

  if (!title || !content) {
    return res.status(400).render("edit-essay", {
      essay: { ...essay.toObject(), title, content },
      error: "Title and content are required.",
    });
  }

  essay.title = title;
  essay.content = content;
  await essay.save();
  recordActivity(req, `Edited essay "${essay.title}"`);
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
    const { essayId, visibility, users, permission } = req.body;
    const currentUser = req.session.user;

    if (!currentUser) {
      return res.redirect("/signin");
    }

    // ✅ Only the author can update visibility of their essay
    const essay = await Essay.findOne({ _id: essayId, author: currentUser._id });
    if (!essay) {
      return res.status(403).send("You can only share your own essays.");
    }

    const safePermission = ["view", "comment", "edit"].includes(permission)
      ? permission
      : "view";

    // ✅ Handle visibility
    if (visibility === "public") {
      essay.visibility = "public";
      essay.allowedViewers = []; // no specific viewers
      essay.publicPermission = safePermission;
    }
    else if (visibility === "shared") {
      essay.visibility = "shared";
      essay.allowedViewers = [];

      if (users && users.trim() !== "") {
        // Convert comma-separated usernames into array
        const usernames = users
          .split(",")
          .map((u) => u.trim())
          .filter(Boolean);

        // Fetch corresponding User IDs
        const sharedUsers = await User.find({ username: { $in: usernames } });

        essay.allowedViewers = sharedUsers.map((u) => ({
          user: u._id,
          permission: safePermission,
        }));
      }
      essay.publicPermission = "view";
    }
    else {
      essay.visibility = "private";
      essay.allowedViewers = [];
      essay.publicPermission = "view";
    }

    await essay.save();

    console.log(
      `✅ Essay "${essay.title}" set to ${essay.visibility} by ${currentUser.username}`
    );
    recordActivity(req, `Updated sharing for "${essay.title}" (${essay.visibility})`);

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
      "allowedViewers.user": req.session.user._id,
      visibility: "shared",
    })
      .populate("author", "username")
      .lean();

    const essayIds = essays.map((e) => e._id);
    const reviews = essayIds.length
      ? await Review.find({ essay: { $in: essayIds } })
          .populate("reviewer", "username")
          .lean()
      : [];

    const reviewsByEssay = reviews.reduce((acc, review) => {
      const key = review.essay.toString();
      acc[key] = acc[key] || [];
      acc[key].push(review);
      return acc;
    }, {});

    const essaysWithReviews = essays.map((essay) => {
      const viewer = essay.allowedViewers.find(
        (v) => v.user.toString() === req.session.user._id.toString()
      );
      return {
        ...essay,
        viewerPermission: viewer?.permission || null,
        canComment: ["comment", "edit"].includes(viewer?.permission),
        canEdit: viewer?.permission === "edit",
        reviews: reviewsByEssay[essay._id.toString()] || [],
      };
    });

    res.render("shared-essays", { user: req.session.user, essays: essaysWithReviews });
  } catch (err) {
    console.error("Error loading shared essays:", err);
    res.status(500).send("Error loading shared essays");
  }
});


// Public essays — visible to everyone
router.get("/essays/public", async (req, res) => {
  try {
    const essays = await Essay.find({ visibility: "public" })
      .populate("author", "username")
      .lean();

    const essayIds = essays.map((e) => e._id);
    const reviews = essayIds.length
      ? await Review.find({ essay: { $in: essayIds } })
          .populate("reviewer", "username")
          .lean()
      : [];

    const reviewsByEssay = reviews.reduce((acc, review) => {
      const key = review.essay.toString();
      acc[key] = acc[key] || [];
      acc[key].push(review);
      return acc;
    }, {});

    const essaysWithReviews = essays.map((essay) => ({
      ...essay,
      viewerPermission: essay.publicPermission,
      canComment:
        Boolean(req.session.user) &&
        ["comment", "edit"].includes(essay.publicPermission),
      canEdit:
        Boolean(req.session.user) && essay.publicPermission === "edit",
      reviews: reviewsByEssay[essay._id.toString()] || [],
    }));

    res.render("public-essays", { user: req.session.user, essays: essaysWithReviews });
  } catch (err) {
    console.error("Error loading public essays:", err);
    res.status(500).send("Error loading public essays");
  }
});

// Add a comment/review to an essay
router.post("/essays/:id/comment", async (req, res) => {
  try {
    if (!req.session.user) return res.redirect("/signin");

    const { rating, comment } = req.body;
    const essay = await Essay.findById(req.params.id);
    if (!essay) return res.status(404).send("Essay not found.");

    const userId = req.session.user._id;
    const permissionEntry = essay.allowedViewers?.find(
      (v) => v.user.toString() === userId.toString()
    );

    const publicPermissions = ["comment", "edit"];
    const canComment =
      essay.author.toString() === userId.toString() ||
      (essay.visibility === "public" &&
        publicPermissions.includes(essay.publicPermission)) ||
      (essay.visibility === "shared" &&
        permissionEntry &&
        ["comment", "edit"].includes(permissionEntry.permission));

    if (!canComment) {
      return res.status(403).send("You are not allowed to comment on this essay.");
    }

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).send("Rating must be a whole number from 1 to 5.");
    }

    await Review.create({
      essay: essay._id,
      reviewer: userId,
      rating: numericRating,
      comment: (comment || "").trim(),
    });

    const ratingStats = await Review.aggregate([
      { $match: { essay: essay._id } },
      { $group: { _id: "$essay", avgRating: { $avg: "$rating" } } },
    ]);
    essay.avgRating = ratingStats[0]
      ? Math.round(ratingStats[0].avgRating * 10) / 10
      : 0;
    await essay.save();

    await User.findByIdAndUpdate(userId, { $inc: { points: 1 } });
    recordActivity(req, `Reviewed "${essay.title}" with ${numericRating}★`);

    const fallback = req.headers.referer || "/dashboard";
    res.redirect(fallback);
  } catch (err) {
    console.error("Error adding comment:", err);
    res.status(500).send("Error adding comment");
  }
});

export default router;
