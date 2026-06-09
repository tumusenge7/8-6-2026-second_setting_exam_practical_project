const express = require('express');
const PDFDocument = require('pdfkit');
const db = require('../db');

const router = express.Router();

function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  return res.status(401).json({ message: 'Unauthorized' });
}

router.use(isAuthenticated);

router.get('/daily', async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().slice(0, 10);

    const [rows] = await db.query(`
      SELECT
        i.ItemName,
        i.Specification,
        i.UnitMeasure,
        i.UnitPrice,
        sd.QuantitySold,
        sd.SubTotalPrice,
        s.SaleDate,
        s.SaleID
      FROM SalesDetail sd
      JOIN Items i ON sd.ItemName = i.ItemName
      JOIN Sales s ON sd.SaleID = s.SaleID
      WHERE s.SaleDate = ?
      ORDER BY s.SaleID, sd.SaleDetailID
    `, [targetDate]);

    const [totalResult] = await db.query(
      'SELECT COALESCE(SUM(TotalPrice), 0) AS GrandTotal FROM Sales WHERE SaleDate = ?',
      [targetDate]
    );

    res.json({
      date: targetDate,
      items: rows,
      grandTotal: totalResult[0].GrandTotal
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/daily-summary', async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().slice(0, 10);

    const [sales] = await db.query(
      'SELECT * FROM Sales WHERE SaleDate = ? ORDER BY SaleID',
      [targetDate]
    );

    const [totalResult] = await db.query(
      'SELECT COALESCE(SUM(TotalPrice), 0) AS GrandTotal FROM Sales WHERE SaleDate = ?',
      [targetDate]
    );

    res.json({
      date: targetDate,
      sales,
      grandTotal: totalResult[0].GrandTotal
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/dashboard', async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);

    const [[{ totalItems }]] = await db.query('SELECT COUNT(*) AS totalItems FROM Items');
    const [[{ lowStockCount }]] = await db.query('SELECT COUNT(*) AS lowStockCount FROM Items WHERE Quantity < 10');
    const [[{ lowStockValue }]] = await db.query('SELECT COALESCE(SUM(Quantity), 0) AS lowStockValue FROM Items WHERE Quantity < 10');
    const [[{ todaySalesCount }]] = await db.query('SELECT COUNT(*) AS todaySalesCount FROM Sales WHERE SaleDate = ?', [today]);
    const [[{ todayRevenue }]] = await db.query('SELECT COALESCE(SUM(TotalPrice), 0) AS todayRevenue FROM Sales WHERE SaleDate = ?', [today]);
    const [[{ totalSales }]] = await db.query('SELECT COUNT(*) AS totalSales FROM Sales');
    const [[{ totalRevenue }]] = await db.query('SELECT COALESCE(SUM(TotalPrice), 0) AS totalRevenue FROM Sales');
    const [[{ totalValue }]] = await db.query('SELECT COALESCE(SUM(UnitPrice * Quantity), 0) AS totalValue FROM Items');

    const [lowStock] = await db.query(
      'SELECT ItemName, Specification, Quantity, UnitPrice FROM Items WHERE Quantity < 10 ORDER BY Quantity ASC LIMIT 5'
    );

    const [recentSales] = await db.query(`
      SELECT s.SaleID, s.SaleDate, s.CustomerName, s.TotalPrice,
             COUNT(sd.SaleDetailID) AS ItemCount
      FROM Sales s
      LEFT JOIN SalesDetail sd ON s.SaleID = sd.SaleID
      GROUP BY s.SaleID, s.SaleDate, s.CustomerName, s.TotalPrice
      ORDER BY s.SaleID DESC LIMIT 5
    `);

    res.json({
      totalItems,
      lowStockCount,
      lowStockValue,
      todaySalesCount,
      todayRevenue,
      totalSales,
      totalRevenue,
      totalValue,
      lowStock,
      recentSales
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/daily-pdf', async (req, res) => {
  try {
    const { date, item } = req.query;
    const targetDate = date || new Date().toISOString().slice(0, 10);

    let query = `
      SELECT
        i.ItemName,
        i.Specification,
        i.UnitMeasure,
        i.UnitPrice,
        sd.QuantitySold,
        sd.SubTotalPrice,
        s.SaleDate,
        s.SaleID
      FROM SalesDetail sd
      JOIN Items i ON sd.ItemName = i.ItemName
      JOIN Sales s ON sd.SaleID = s.SaleID
      WHERE s.SaleDate = ?`;
    const params = [targetDate];
    if (item) { query += ' AND i.ItemName LIKE ?'; params.push(`%${item}%`); }
    query += ' ORDER BY s.SaleID, sd.SaleDetailID';

    const [rows] = await db.query(query, params);

    const grandTotal = rows.reduce((sum, r) => sum + Number(r.SubTotalPrice), 0);

    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="sales-report-${targetDate}.pdf"`);
    doc.pipe(res);

    const L = 50, R = 545, W = R - L;

    // Header background
    doc.rect(L, 40, W, 70).fill('#4f46e5');
    doc.fill('white').fontSize(20).font('Helvetica-Bold').text('Dab Enterprise Ltd', L, 52, { width: W, align: 'center' });
    doc.fontSize(11).font('Helvetica').text('Daily Sales Report', L, 76, { width: W, align: 'center' });
    doc.fill('#c7d2fe').fontSize(9).text(`Date: ${targetDate}`, L, 96, { width: W, align: 'center' });

    doc.moveDown(3);

    // Info row
    doc.fill('#374151').fontSize(9).font('Helvetica');
    doc.text(`Generated: ${new Date().toLocaleString()}`, L, doc.y, { width: W, align: 'right' });
    doc.moveDown(0.8);

    // Column definitions: { label, x, width, align }
    const cols = [
      { label: '#',            x: L,       w: 25,  align: 'center' },
      { label: 'Item Name',    x: L+25,    w: 120, align: 'left'   },
      { label: 'Specification',x: L+145,   w: 110, align: 'left'   },
      { label: 'Unit',         x: L+255,   w: 55,  align: 'center' },
      { label: 'Unit Price',   x: L+310,   w: 65,  align: 'right'  },
      { label: 'Qty Sold',     x: L+375,   w: 55,  align: 'right'  },
      { label: 'SubTotal',     x: L+430,   w: 65,  align: 'right'  },
    ];

    const rowH = 22;
    let tableTop = doc.y;

    // Table header background
    doc.rect(L, tableTop, W, rowH).fill('#e0e7ff');
    doc.fill('#1e1b4b').fontSize(8).font('Helvetica-Bold');
    cols.forEach(c => doc.text(c.label, c.x + 3, tableTop + 7, { width: c.w - 6, align: c.align }));

    // Header bottom border
    doc.moveTo(L, tableTop + rowH).lineTo(R, tableTop + rowH).lineWidth(1).stroke('#4f46e5');

    let y = tableTop + rowH;

    rows.forEach((r, idx) => {
      // Alternate row background
      doc.rect(L, y, W, rowH).fill(idx % 2 === 0 ? '#ffffff' : '#f5f3ff');

      doc.fill('#111827').fontSize(8).font('Helvetica');
      doc.text(String(idx + 1),                          cols[0].x + 3, y + 7, { width: cols[0].w - 6, align: cols[0].align });
      doc.text(r.ItemName,                               cols[1].x + 3, y + 7, { width: cols[1].w - 6, align: cols[1].align });
      doc.text((r.Specification || '-').slice(0, 20),    cols[2].x + 3, y + 7, { width: cols[2].w - 6, align: cols[2].align });
      doc.text(r.UnitMeasure || '-',                     cols[3].x + 3, y + 7, { width: cols[3].w - 6, align: cols[3].align });
      doc.text(Number(r.UnitPrice).toFixed(2),           cols[4].x + 3, y + 7, { width: cols[4].w - 6, align: cols[4].align });
      doc.text(String(r.QuantitySold),                   cols[5].x + 3, y + 7, { width: cols[5].w - 6, align: cols[5].align });
      doc.text(Number(r.SubTotalPrice).toFixed(2),       cols[6].x + 3, y + 7, { width: cols[6].w - 6, align: cols[6].align });

      // Row bottom border
      doc.moveTo(L, y + rowH).lineTo(R, y + rowH).lineWidth(0.3).stroke('#d1d5db');
      y += rowH;
    });

    if (rows.length === 0) {
      doc.rect(L, y, W, rowH).fill('#f9fafb');
      doc.fill('#9ca3af').fontSize(9).font('Helvetica').text('No sales records found.', L, y + 7, { width: W, align: 'center' });
      y += rowH;
    }

    // Outer table border
    doc.rect(L, tableTop, W, y - tableTop).lineWidth(1).stroke('#4f46e5');

    // Grand Total box
    doc.moveDown(1);
    const totalBoxY = y + 15;
    doc.rect(L + 330, totalBoxY, 215, 28).fill('#4f46e5');
    doc.fill('white').fontSize(11).font('Helvetica-Bold')
      .text(`Grand Total:  ${grandTotal.toFixed(2)}`, L + 333, totalBoxY + 8, { width: 209, align: 'right' });

    // Footer
    const footerY = totalBoxY + 50;
    doc.moveTo(L, footerY).lineTo(R, footerY).lineWidth(0.5).stroke('#e5e7eb');
    doc.fill('#9ca3af').fontSize(8).font('Helvetica')
      .text('Dab Enterprise Ltd — Confidential', L, footerY + 6, { width: W, align: 'center' });

    doc.end();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
