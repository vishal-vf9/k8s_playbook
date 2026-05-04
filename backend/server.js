const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

const products = [
  { id: 1, name: 'Classic White Shirt', price: 29.99, description: 'A clean everyday essential.' },
  { id: 2, name: 'Denim Jacket', price: 79.99, description: 'Stylish layering piece for cool weather.' },
  { id: 3, name: 'Black Joggers', price: 39.99, description: 'Comfortable activewear with modern fit.' }
];

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.get('/api/products', (req, res) => {
  res.json(products);
});

app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
