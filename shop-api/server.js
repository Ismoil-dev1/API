const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();
const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.log('Database connection error:', err);
    } else {
        console.log('MySQL Connected');
    }
});

app.get('/categories', (req, res) => {

    const sql = 'SELECT * FROM categories';

    db.query(sql, (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json(result);
    });
});

app.post('/categories', (req, res) => {

    const { name, parent_id } = req.body;

    const sql = `
        INSERT INTO categories(name, parent_id)
        VALUES (?, ?)
    `;

    db.query(sql, [name, parent_id || null], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json({
            message: 'Category added',
            id: result.insertId
        });
    });
});

app.delete('/categories/:id', (req, res) => {

    const { id } = req.params;

    const sql = 'DELETE FROM categories WHERE id = ?';

    db.query(sql, [id], (err) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json({
            message: 'Category deleted'
        });
    });
});

app.get('/products', (req, res) => {

    const sql = `
        SELECT products.*, categories.name AS category_name
        FROM products
        LEFT JOIN categories
        ON products.category_id = categories.id
    `;

    db.query(sql, (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json(result);
    });
});


app.get('/products/category/:id', (req, res) => {

    const { id } = req.params;

    const sql = 'SELECT * FROM products WHERE category_id = ?';

    db.query(sql, [id], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json(result);
    });
});

app.delete('/products/:id', (req, res) => {

    const { id } = req.params;

    const sql = 'DELETE FROM products WHERE id = ?';

    db.query(sql, [id], (err) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json({
            message: 'Product deleted'
        });
    });
});
app.get('/products/:id', (req, res) => {

    const { id } = req.params;

    const sql = 'SELECT * FROM products WHERE id = ?';

    db.query(sql, [id], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.json(result[0]);
    });
});
app.post('/products', (req, res) => {

    const { name, price, category_id } = req.body;

    const sql = `
        INSERT INTO products(name, price, category_id)
        VALUES (?, ?, ?)
    `;

    db.query(sql, [name, price, category_id], (err, result) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json({
            message: 'Product added',
            id: result.insertId
        });
    });
});
app.listen(process.env.PORT, () => {

    console.log(`Server running on port ${process.env.PORT}`);
});