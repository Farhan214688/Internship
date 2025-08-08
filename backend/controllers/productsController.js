const db = require('../config/database');

exports.getAllProducts = (req, res) => {
  db.query('SELECT * FROM products', (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
};

exports.createProduct = (req, res) => {
  const { name, price, image } = req.body;
  const id = Math.random().toString(36).substr(2, 4);
  const query = 'INSERT INTO products (id, name, price, image) VALUES (?, ?, ?, ?)';
  db.query(query, [id, name, price, image], (err, result) => {
    if (err) {
      console.error('Error creating product:', err);
      return res.status(500).json({ error: 'Failed to create product' });
    }
    res.status(201).json({ id, name, price, image, message: 'Product created successfully' });
  });
};

exports.updateProduct = (req, res) => {
  const { id } = req.params;
  const { name, price, image } = req.body;
  const query = 'UPDATE products SET name = ?, price = ?, image = ? WHERE id = ?';
  db.query(query, [name, price, image, id], (err, result) => {
    if (err) {
      console.error('Error updating product:', err);
      return res.status(500).json({ error: 'Failed to update product' });
    }
    res.json({ message: 'Product updated successfully' });
  });
};

exports.deleteProduct = (req, res) => {
  const { id } = req.params;
  const query = 'DELETE FROM products WHERE id = ?';
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting product:', err);
      return res.status(500).json({ error: 'Failed to delete product' });
    }
    res.json({ message: 'Product deleted successfully' });
  });
}; 