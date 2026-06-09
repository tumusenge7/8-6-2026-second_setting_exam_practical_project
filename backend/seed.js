const db = require('./db');
const bcrypt = require('bcryptjs');

async function seed() {
  try {
    await db.query('SET FOREIGN_KEY_CHECKS = 0');

    await db.query('TRUNCATE TABLE SalesDetail');
    await db.query('TRUNCATE TABLE Sales');
    await db.query('TRUNCATE TABLE Items');
    await db.query('TRUNCATE TABLE Users');

    await db.query('SET FOREIGN_KEY_CHECKS = 1');

    const hashed = await bcrypt.hash('blaise123', 10);

    await db.query(
      'INSERT INTO Users (UserName, Password) VALUES (?, ?)',
      ['blaise', hashed]
    );

    const items = [
      ['Cement', 'Portland 42.5R, 50kg bag', 'Bag', 200, 15.00],
      ['Iron Bars', '12mm diameter, 12m length', 'Piece', 150, 18.50],
      ['Red Bricks', 'Standard 6-hole, per piece', 'Piece', 5000, 0.35],
      ['Roofing Sheets', 'Gauge 28, 2.4m x 0.9m', 'Piece', 80, 22.00],
      ['Paint 20L', 'White emulsion, premium quality', 'Bucket', 40, 45.00],
      ['PVC Pipes', '4-inch diameter, 3m length', 'Piece', 120, 12.75],
      ['Nails 2-inch', 'Iron nails, 1kg pack', 'Pack', 300, 3.50],
      ['River Sand', 'Fine grade, per ton', 'Ton', 50, 30.00]
    ];

    for (const item of items) {
      await db.query(
        'INSERT INTO Items (ItemName, Specification, UnitMeasure, Quantity, UnitPrice) VALUES (?, ?, ?, ?, ?)',
        item
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000)
      .toISOString()
      .slice(0, 10);

    const [sale1Result] = await db.query(
      'INSERT INTO Sales (SaleDate, CustomerName, TotalPrice) VALUES (?, ?, ?)',
      [today, 'Rwanda Construction Ltd', 2945.00]
    );

    const sale1Id = sale1Result.insertId;

    await db.query(
      'INSERT INTO SalesDetail (SaleID, ItemName, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)',
      [sale1Id, 'Cement', 50, 750.00]
    );

    await db.query(
      'INSERT INTO SalesDetail (SaleID, ItemName, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)',
      [sale1Id, 'Iron Bars', 30, 555.00]
    );

    await db.query(
      'INSERT INTO SalesDetail (SaleID, ItemName, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)',
      [sale1Id, 'Red Bricks', 2000, 700.00]
    );

    await db.query(
      'INSERT INTO SalesDetail (SaleID, ItemName, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)',
      [sale1Id, 'River Sand', 2, 60.00]
    );

    await db.query(
      'INSERT INTO SalesDetail (SaleID, ItemName, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)',
      [sale1Id, 'Roofing Sheets', 40, 880.00]
    );

    await db.query(
      'UPDATE Items SET Quantity = Quantity - 50 WHERE ItemName = ?',
      ['Cement']
    );

    await db.query(
      'UPDATE Items SET Quantity = Quantity - 30 WHERE ItemName = ?',
      ['Iron Bars']
    );

    await db.query(
      'UPDATE Items SET Quantity = Quantity - 2000 WHERE ItemName = ?',
      ['Red Bricks']
    );

    await db.query(
      'UPDATE Items SET Quantity = Quantity - 2 WHERE ItemName = ?',
      ['River Sand']
    );

    await db.query(
      'UPDATE Items SET Quantity = Quantity - 40 WHERE ItemName = ?',
      ['Roofing Sheets']
    );

    const [sale2Result] = await db.query(
      'INSERT INTO Sales (SaleDate, CustomerName, TotalPrice) VALUES (?, ?, ?)',
      [yesterday, 'Kigali Homes Ltd', 965.00]
    );

    const sale2Id = sale2Result.insertId;

    await db.query(
      'INSERT INTO SalesDetail (SaleID, ItemName, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)',
      [sale2Id, 'Cement', 30, 450.00]
    );

    await db.query(
      'INSERT INTO SalesDetail (SaleID, ItemName, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)',
      [sale2Id, 'Paint 20L', 5, 225.00]
    );

    await db.query(
      'INSERT INTO SalesDetail (SaleID, ItemName, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)',
      [sale2Id, 'PVC Pipes', 20, 255.00]
    );

    await db.query(
      'INSERT INTO SalesDetail (SaleID, ItemName, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)',
      [sale2Id, 'Nails 2-inch', 10, 35.00]
    );

    await db.query(
      'UPDATE Items SET Quantity = Quantity - 30 WHERE ItemName = ?',
      ['Cement']
    );

    await db.query(
      'UPDATE Items SET Quantity = Quantity - 5 WHERE ItemName = ?',
      ['Paint 20L']
    );

    await db.query(
      'UPDATE Items SET Quantity = Quantity - 20 WHERE ItemName = ?',
      ['PVC Pipes']
    );

    await db.query(
      'UPDATE Items SET Quantity = Quantity - 10 WHERE ItemName = ?',
      ['Nails 2-inch']
    );

    console.log('Seed complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();