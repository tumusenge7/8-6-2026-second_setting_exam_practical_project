const express = require('express');
const db = require('../db');
const { isTextOnly, isPositiveInt, isPositiveNum } = require('../validate');

const router = express.Router();

function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  return res.status(401).json({ message: 'Unauthorized' });
}

router.use(isAuthenticated);

router.post('/', async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const { SaleDate, CustomerName, Details } = req.body;

    if (!SaleDate || !CustomerName || !Details || Details.length === 0) {
      return res.status(400).json({ message: 'SaleDate, CustomerName, and Details are required' });
    }
    if (!isTextOnly(CustomerName)) {
      return res.status(400).json({ message: 'CustomerName must contain only letters' });
    }

    let totalPrice = 0;
    for (const d of Details) {
      if (!d.ItemName) {
        return res.status(400).json({ message: 'Each detail must have an ItemName' });
      }
      if (!isPositiveInt(d.QuantitySold)) {
        return res.status(400).json({ message: 'QuantitySold must be a positive whole number' });
      }
      const [itemRows] = await connection.query('SELECT UnitPrice, Quantity FROM Items WHERE ItemName = ?', [d.ItemName]);
      if (itemRows.length === 0) {
        return res.status(404).json({ message: `Item ${d.ItemName} not found` });
      }
      if (itemRows[0].Quantity < d.QuantitySold) {
        return res.status(400).json({ message: `Insufficient stock for ${d.ItemName}` });
      }
      d.UnitPrice = itemRows[0].UnitPrice;
      d.SubTotalPrice = d.QuantitySold * d.UnitPrice;
      totalPrice += d.SubTotalPrice;
    }

    const [saleResult] = await connection.query(
      'INSERT INTO Sales (SaleDate, CustomerName, TotalPrice) VALUES (?, ?, ?)',
      [SaleDate, CustomerName, totalPrice]
    );
    const saleId = saleResult.insertId;

    for (const d of Details) {
      await connection.query(
        'INSERT INTO SalesDetail (SaleID, ItemName, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)',
        [saleId, d.ItemName, d.QuantitySold, d.SubTotalPrice]
      );
      await connection.query(
        'UPDATE Items SET Quantity = Quantity - ? WHERE ItemName = ?',
        [d.QuantitySold, d.ItemName]
      );
    }

    await connection.commit();
    res.status(201).json({ message: 'Sale created', SaleID: saleId, TotalPrice: totalPrice });
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ message: err.message });
  } finally {
    connection.release();
  }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT s.SaleID, s.SaleDate, s.CustomerName, s.TotalPrice,
             sd.SaleDetailID, sd.ItemName, sd.QuantitySold, sd.SubTotalPrice
      FROM Sales s
      LEFT JOIN SalesDetail sd ON s.SaleID = sd.SaleID
      ORDER BY s.SaleID DESC, sd.SaleDetailID
    `);
    const salesMap = {};
    for (const row of rows) {
      if (!salesMap[row.SaleID]) {
        salesMap[row.SaleID] = {
          SaleID: row.SaleID,
          SaleDate: row.SaleDate,
          CustomerName: row.CustomerName,
          TotalPrice: row.TotalPrice,
          Details: []
        };
      }
      if (row.SaleDetailID) {
        salesMap[row.SaleID].Details.push({
          SaleDetailID: row.SaleDetailID,
          ItemName: row.ItemName,
          QuantitySold: row.QuantitySold,
          SubTotalPrice: row.SubTotalPrice
        });
      }
    }
    res.json(Object.values(salesMap));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [saleRows] = await db.query('SELECT * FROM Sales WHERE SaleID = ?', [req.params.id]);
    if (saleRows.length === 0) return res.status(404).json({ message: 'Sale not found' });
    const [detailRows] = await db.query(
      'SELECT sd.*, i.UnitPrice FROM SalesDetail sd JOIN Items i ON sd.ItemName = i.ItemName WHERE sd.SaleID = ?',
      [req.params.id]
    );
    res.json({ ...saleRows[0], Details: detailRows });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
