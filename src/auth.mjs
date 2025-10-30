import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from './db.mjs';

const router = Router();

// GET signup
router.get('/signup', (req, res) => {
  res.render('signup');
});

// POST signup
router.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  const hash = bcrypt.hashSync(password, 10);
  const user = await User.create({ username, email, passwordHash: hash });
  req.session.user = { _id: user._id, username: user.username };
  res.redirect('/');
});

// GET login
router.get('/login', (req, res) => {
  res.render('login');
});

// POST login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (user && bcrypt.compareSync(password, user.passwordHash)) {
    req.session.user = { _id: user._id, username: user.username };
    res.redirect('/');
  } else {
    res.render('login', { error: 'Invalid login' });
  }
});

// GET logout
router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

export default router;
