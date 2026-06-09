const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { isTextOnly } = require('../validate');

const router = express.Router();

function isAuthenticated(req, res, next) {
  if (req.session.user) {
    return next();
  }
  return res.status(401).json({ message: 'Unauthorized' });
}

router.post('/register', async (req, res) => {
  try {
    const { UserName, Password } = req.body;
    if (!UserName || !Password) {
      return res.status(400).json({ message: 'UserName and Password are required' });
    }
    if (!isTextOnly(UserName)) {
      return res.status(400).json({ message: 'UserName must contain only letters' });
    }
    if (UserName.length < 3) {
      return res.status(400).json({ message: 'UserName must be at least 3 characters' });
    }
    const hashed = await bcrypt.hash(Password, 10);
    await db.query('INSERT INTO Users (UserName, Password) VALUES (?, ?)', [UserName, hashed]);
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Username already exists' });
    }
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { UserName, Password } = req.body;
    if (!UserName || !Password) {
      return res.status(400).json({ message: 'UserName and Password are required' });
    }
    if (!isTextOnly(UserName)) {
      return res.status(400).json({ message: 'UserName must contain only letters' });
    }
    const [rows] = await db.query('SELECT * FROM Users WHERE UserName = ?', [UserName]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const match = await bcrypt.compare(Password, rows[0].Password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    req.session.user = { UserName: rows[0].UserName };
    res.json({ message: 'Login successful', user: req.session.user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ message: 'Logged out' });
});

router.get('/me', isAuthenticated, (req, res) => {
  res.json({ user: req.session.user });
});

module.exports = router;
