import './config.mjs';
import './db.mjs';
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url';
import authRouter from './auth.mjs';


const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.listen(process.env.PORT ?? 3000);
