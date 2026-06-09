const express = require('express');
const db = require('../db');
const { isTextOnly, isPositiveInt, isPositiveNum } = require('../validate');

const router = express.Router();

function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  return res.status(401).json({ message: 'Unauthorized' });
}

router.use(isAuthenticated);

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Items ORDER BY ItemName');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { ItemName, Specification, UnitMeasure, Quantity, UnitPrice } = req.body;
    if (!ItemName) {
      return res.status(400).json({ message: 'ItemName is required' });
    }
    if (!/^[A-Za-z\s]+$/.test(ItemName)) {
      return res.status(400).json({ message: 'ItemName must contain only letters' });
    }
    if (!isPositiveInt(Quantity)) {
      return res.status(400).json({ message: 'Quantity must be a positive whole number' });
    }
    if (!isPositiveNum(UnitPrice)) {
      return res.status(400).json({ message: 'UnitPrice must be a positive number' });
    }
    await db.query(
      'INSERT INTO Items (ItemName, Specification, UnitMeasure, Quantity, UnitPrice) VALUES (?, ?, ?, ?, ?)',
      [ItemName, Specification || null, UnitMeasure || null, Quantity, UnitPrice]
    );
    res.status(201).json({ message: 'Item created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Item already exists' });
    }
    res.status(500).json({ message: err.message });
  }
});

router.put('/:ItemName', async (req, res) => {
  try {
    const { Specification, UnitMeasure, Quantity, UnitPrice } = req.body;
    if (Quantity !== undefined && !isPositiveInt(Quantity)) {
      return res.status(400).json({ message: 'Quantity must be a positive whole number' });
    }
    if (UnitPrice !== undefined && !isPositiveNum(UnitPrice)) {
      return res.status(400).json({ message: 'UnitPrice must be a positive number' });
    }
    await db.query(
      'UPDATE Items SET Specification=?, UnitMeasure=?, Quantity=?, UnitPrice=? WHERE ItemName=?',
      [Specification || null, UnitMeasure || null, Quantity, UnitPrice, req.params.ItemName]
    );
    res.json({ message: 'Item updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:ItemName', async (req, res) => {
  try {
    await db.query('DELETE sd FROM SalesDetail sd WHERE sd.ItemName = ?', [req.params.ItemName]);
    await db.query('DELETE FROM Items WHERE ItemName = ?', [req.params.ItemName]);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
