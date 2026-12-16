import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import session from "express-session";
import MongoStore from "connect-mongo";
import hbs from "hbs";

import "./config.mjs";
import "./db.mjs";

import authRouter from "./auth.mjs";
import essaysRouter from "./essays.mjs";

hbs.registerHelper("gt", (a, b) => a > b);
hbs.registerHelper("multiply", (a, b) => (Number(a) || 0) * (Number(b) || 0));

class ActivityTracker {
  constructor(session) {
    this.session = session;
    this.session.activities = this.session.activities || [];
  }

  add(message) {
    const entry = {
      message,
      timestamp: new Date().toLocaleString(),
    };
    this.session.activities.unshift(entry);
    this.session.activities = this.session.activities.slice(0, 5);
    return entry;
  }
}

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "hbs");

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

app.use(
  session({
    secret: process.env.SESSION_SECRET || "essayrev-secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.DSN,
      ttl: 14 * 24 * 60 * 60,
    }),
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
  })
);

app.use((req, res, next) => {
  if (req.session) {
    req.activityTracker = new ActivityTracker(req.session);
  }
  next();
});

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

app.get("/", (req, res) => {
  res.render("homepage", { user: req.session.user });
});
app.use("/", authRouter);
app.use("/", essaysRouter);



const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ EssayRev running on port ${PORT}`);
});
