const db = require('../config/database');

exports.getAllUsers = (req, res) => {
  db.query('SELECT id, username, email, password FROM users', (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
};

exports.createUser = (req, res) => {
  const { username, email, password } = req.body;
  const id = Math.random().toString(36).substr(2, 4);
  const query = 'INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?)';
  db.query(query, [id, username, email, password], (err, result) => {
    if (err) {
      console.error('Error creating user:', err);
      return res.status(500).json({ error: 'Failed to create user' });
    }
    res.status(201).json({ id, username, email, message: 'User created successfully' });
  });
};

exports.updateUser = (req, res) => {
  const { id } = req.params;
  const { username, email, password } = req.body;
  const query = 'UPDATE users SET username = ?, email = ?, password = ? WHERE id = ?';
  db.query(query, [username, email, password, id], (err, result) => {
    if (err) {
      console.error('Error updating user:', err);
      return res.status(500).json({ error: 'Failed to update user' });
    }
    res.json({ message: 'User updated successfully' });
  });
};

exports.deleteUser = (req, res) => {
  const { id } = req.params;
  const query = 'DELETE FROM users WHERE id = ?';
  db.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error deleting user:', err);
      return res.status(500).json({ error: 'Failed to delete user' });
    }
    res.json({ message: 'User deleted successfully' });
  });
}; 