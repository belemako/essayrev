import "./config.mjs";
import "./db.mjs";
import express from "express";
import hbs from "hbs";
import session from "express-session";
import path from "path";
import { fileURLToPath } from "url";
import authRouter from "./auth.mjs";
import essaysRouter from './essays.mjs';



const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(session({
  secret: process.env.SESSION_SECRET || "essayrev-secret",
  resave: false,
  saveUninitialized: false
}));

app.set("views", path.join(__dirname, "views"));

app.set("view engine", "hbs");

// Register helper
hbs.registerHelper("gt", function (a, b) {
  return a > b;
});

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use((req, res, next) => {
  res.locals.user = req.session.user;
  next();
});


app.get("/", (req, res) => {
    res.render("homepage", {user: null });
});


app.get("/signin", (req, res) => {
    res.render("signin");
});

app.use("/", authRouter);
app.use("/", essaysRouter);

app.get("/dashboard", (req, res) => {
  // For now, simulate a logged-in user
//   const user = { username: "belemako" }; // TODO: replace with session later
  res.render("dashboard");
});




app.listen(process.env.PORT ?? 3000);
