const db = require('../config/database');

exports.getAllOrders = (req, res) => {
  db.query('SELECT * FROM orders', (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
};

exports.createOrder = (req, res) => {
  const orderData = req.body;
  const id = Math.random().toString(36).substr(2, 4);
  const query = 'INSERT INTO orders (id, orderNumber, customerInfo, paymentInfo, items, total, status, orderDate, shippingStatus) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
  db.query(query, [
    id,
    orderData.orderNumber,
    JSON.stringify(orderData.customerInfo),
    JSON.stringify(orderData.paymentInfo),
    JSON.stringify(orderData.items),
    orderData.total,
    orderData.status,
    // Convert ISO string to MySQL DATETIME format
    orderData.orderDate ? orderData.orderDate.slice(0, 19).replace('T', ' ') : new Date().toISOString().slice(0, 19).replace('T', ' '),
    orderData.shippingStatus
  ], (err, result) => {
    if (err) {
      console.error('Error creating order:', err);
      return res.status(500).json({ error: 'Failed to create order' });
    }
    res.status(201).json({ id, ...orderData, message: 'Order created successfully' });
  });
};

exports.updateOrder = (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  let query = 'UPDATE orders SET ';
  let values = [];
  let updateFields = [];
  if (updates.status !== undefined) {
    updateFields.push('status = ?');
    values.push(updates.status);
  }
  if (updates.shippingStatus !== undefined) {
    updateFields.push('shippingStatus = ?');
    values.push(updates.shippingStatus);
  }
  if (updateFields.length === 0) {
    return res.status(400).json({ error: 'No valid fields to update' });
  }
  query += updateFields.join(', ') + ' WHERE id = ?';
  values.push(id);
  db.query(query, values, (err, result) => {
    if (err) {
      console.error('Error updating order:', err);
      return res.status(500).json({ error: 'Failed to update order' });
    }
    res.json({ message: 'Order updated successfully' });
  });
};

exports.deleteOrder = (req, res) => {
  const { id } = req.params;
  const query = 'DELETE FROM orders WHERE id = ?';
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting order:', err);
      return res.status(500).json({ error: 'Failed to delete order' });
    }
    res.json({ message: 'Order deleted successfully' });
  });
}; 