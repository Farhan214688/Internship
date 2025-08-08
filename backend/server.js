const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./config/database');
const fs = require('fs');
const path = require('path');
const usersController = require('./controllers/usersController');
const productsController = require('./controllers/productsController');
const ordersController = require('./controllers/ordersController');
const { authService, userService, productService, authenticateToken } = require('./machine');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Run table creation SQL from models
['users', 'products', 'orders'].forEach(model => {
  const sql = require(`./models/${model}.js`);
  db.query(sql, (err) => {
    if (err) {
      console.error(`Error creating table for ${model}:`, err);
    } else {
      console.log(`Table for ${model} checked/created.`);
    }
  });
});

// FSM Authentication Routes
app.post('/auth/signup', async (req, res) => {
  const { username, email, password } = req.body;
  
  try {
    const result = await new Promise((resolve, reject) => {
      authService.send({ type: 'SIGNUP', username, email, password });
      
      authService.subscribe((state) => {
        if (state.matches('signedUp')) {
          resolve({ success: true, user: state.context.user });
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const result = await new Promise((resolve, reject) => {
      authService.send({ type: 'LOGIN', email, password });
      
      authService.subscribe((state) => {
        if (state.matches('loggedIn')) {
          resolve({ 
            success: true, 
            user: state.context.user, 
            token: state.context.token 
          });
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.json(result);
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

app.post('/auth/logout', authenticateToken, async (req, res) => {
  try {
    authService.send({ type: 'LOGOUT' });
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/auth/refresh', async (req, res) => {
  const { token } = req.body;
  
  try {
    const result = await new Promise((resolve, reject) => {
      authService.send({ type: 'REFRESH_TOKEN', token });
      
      authService.subscribe((state) => {
        if (state.matches('loggedIn')) {
          resolve({ success: true, token: state.context.token });
        } else if (state.matches('loggedOut')) {
          reject(new Error('Token refresh failed'));
        }
      });
    });
    
    res.json(result);
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

// FSM User Management Routes
app.get('/fsm/users', authenticateToken, async (req, res) => {
  try {
    const result = await new Promise((resolve, reject) => {
      userService.send({ type: 'FETCH_USERS' });
      
      userService.subscribe((state) => {
        if (state.matches('usersLoaded')) {
          resolve(state.context.users);
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/fsm/users/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await new Promise((resolve, reject) => {
      userService.send({ type: 'FETCH_USER', id });
      
      userService.subscribe((state) => {
        if (state.matches('userLoaded')) {
          resolve(state.context.currentUser);
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.json(result);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

app.put('/fsm/users/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { username, email } = req.body;
  
  try {
    const result = await new Promise((resolve, reject) => {
      userService.send({ type: 'UPDATE_USER', id, username, email });
      
      userService.subscribe((state) => {
        if (state.matches('userUpdated')) {
          resolve(state.context.currentUser);
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/fsm/users/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  
  try {
    await new Promise((resolve, reject) => {
      userService.send({ type: 'DELETE_USER', id });
      
      userService.subscribe((state) => {
        if (state.matches('userDeleted')) {
          resolve();
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// FSM Product Management Routes
app.get('/fsm/products', async (req, res) => {
  try {
    const result = await new Promise((resolve, reject) => {
      productService.send({ type: 'FETCH_PRODUCTS' });
      
      productService.subscribe((state) => {
        if (state.matches('productsLoaded')) {
          resolve(state.context.products);
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/fsm/products/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const result = await new Promise((resolve, reject) => {
      productService.send({ type: 'FETCH_PRODUCT', id });
      
      productService.subscribe((state) => {
        if (state.matches('productLoaded')) {
          resolve(state.context.currentProduct);
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.json(result);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

app.post('/fsm/products', authenticateToken, async (req, res) => {
  const { name, description, price, category } = req.body;
  
  try {
    const result = await new Promise((resolve, reject) => {
      productService.send({ type: 'CREATE_PRODUCT', name, description, price, category });
      
      productService.subscribe((state) => {
        if (state.matches('productCreated')) {
          resolve(state.context.products[state.context.products.length - 1]);
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/fsm/products/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, description, price, category } = req.body;
  
  try {
    const result = await new Promise((resolve, reject) => {
      productService.send({ type: 'UPDATE_PRODUCT', id, name, description, price, category });
      
      productService.subscribe((state) => {
        if (state.matches('productUpdated')) {
          resolve(state.context.currentProduct);
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/fsm/products/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  
  try {
    await new Promise((resolve, reject) => {
      productService.send({ type: 'DELETE_PRODUCT', id });
      
      productService.subscribe((state) => {
        if (state.matches('productDeleted')) {
          resolve();
        } else if (state.matches('error')) {
          reject(new Error(state.context.error));
        }
      });
    });
    
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// FSM State Monitoring Routes
app.get('/fsm/state/auth', (req, res) => {
  const state = authService.getSnapshot();
  res.json({
    state: state.value,
    context: state.context,
    can: {
      signup: state.can({ type: 'SIGNUP' }),
      login: state.can({ type: 'LOGIN' }),
      logout: state.can({ type: 'LOGOUT' }),
      refreshToken: state.can({ type: 'REFRESH_TOKEN' })
    }
  });
});

app.get('/fsm/state/user', (req, res) => {
  const state = userService.getSnapshot();
  res.json({
    state: state.value,
    context: state.context,
    can: {
      fetchUsers: state.can({ type: 'FETCH_USERS' }),
      fetchUser: state.can({ type: 'FETCH_USER' }),
      updateUser: state.can({ type: 'UPDATE_USER' }),
      deleteUser: state.can({ type: 'DELETE_USER' })
    }
  });
});

app.get('/fsm/state/product', (req, res) => {
  const state = productService.getSnapshot();
  res.json({
    state: state.value,
    context: state.context,
    can: {
      fetchProducts: state.can({ type: 'FETCH_PRODUCTS' }),
      fetchProduct: state.can({ type: 'FETCH_PRODUCT' }),
      createProduct: state.can({ type: 'CREATE_PRODUCT' }),
      updateProduct: state.can({ type: 'UPDATE_PRODUCT' }),
      deleteProduct: state.can({ type: 'DELETE_PRODUCT' })
    }
  });
});

// Legacy API routes (keeping for backward compatibility)
app.get('/users', usersController.getAllUsers);
app.post('/users', usersController.createUser);
app.put('/users/:id', usersController.updateUser);
app.delete('/users/:id', usersController.deleteUser);

app.get('/products', productsController.getAllProducts);
app.post('/products', productsController.createProduct);
app.put('/products/:id', productsController.updateProduct);
app.delete('/products/:id', productsController.deleteProduct);

app.get('/orders', ordersController.getAllOrders);
app.post('/orders', ordersController.createOrder);
app.patch('/orders/:id', ordersController.updateOrder);
app.delete('/orders/:id', ordersController.deleteOrder);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    fsm: {
      auth: authService.getSnapshot().value,
      user: userService.getSnapshot().value,
      product: productService.getSnapshot().value
    }
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('FSM Integration Status:');
  console.log('- Authentication Machine: Active');
  console.log('- User Management Machine: Active');
  console.log('- Product Management Machine: Active');
  console.log('- Legacy API Routes: Available');
  console.log('- FSM API Routes: Available at /fsm/*');
  console.log('- State Monitoring: Available at /fsm/state/*');
});
