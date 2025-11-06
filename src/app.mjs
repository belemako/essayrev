import './config.mjs';
import './db.mjs';
import express from 'express'
import hbs from 'hbs';
import path from 'path'
import { fileURLToPath } from 'url';
import authRouter from './auth.mjs';



const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set('views', path.join(__dirname, 'views'));

app.set("view engine", "hbs");

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));


app.get('/', (req, res) => {
    res.render("homepage", {user: null });
});


app.get('/signin', (req, res) => {
    res.render("signin");
});

app.use('/', authRouter);

app.get('/dashboard', (req, res) => {
  // For now, simulate a logged-in user
  const user = { username: 'belemako' }; // TODO: replace with session later
  res.render('dashboard', { user });
});




app.listen(process.env.PORT ?? 3000);
