const { createMachine, interpret } = require('xstate');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./config/database');

// JWT Secret (in production, this should be in environment variables)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Authentication State Machine
const authMachine = createMachine({
  id: 'auth',
  initial: 'idle',
  context: {
    user: null,
    error: null,
    token: null
  },
  states: {
    idle: {
      on: {
        SIGNUP: 'signingUp',
        LOGIN: 'loggingIn',
        LOGOUT: 'loggedOut'
      }
    },
    signingUp: {
      entry: 'clearError',
      invoke: {
        src: 'signupService',
        onDone: {
          target: 'signedUp',
          actions: 'setUser'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      },
      on: {
        CANCEL: 'idle'
      }
    },
    signedUp: {
      on: {
        LOGIN: 'loggingIn',
        LOGOUT: 'loggedOut'
      }
    },
    loggingIn: {
      entry: 'clearError',
      invoke: {
        src: 'loginService',
        onDone: {
          target: 'loggedIn',
          actions: 'setUserAndToken'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      },
      on: {
        CANCEL: 'idle'
      }
    },
    loggedIn: {
      on: {
        LOGOUT: 'loggedOut',
        REFRESH_TOKEN: 'refreshingToken'
      }
    },
    refreshingToken: {
      invoke: {
        src: 'refreshTokenService',
        onDone: {
          target: 'loggedIn',
          actions: 'setToken'
        },
        onError: {
          target: 'loggedOut',
          actions: 'setError'
        }
      }
    },
    loggedOut: {
      entry: 'clearUser',
      on: {
        LOGIN: 'loggingIn',
        SIGNUP: 'signingUp'
      }
    },
    error: {
      on: {
        RETRY: 'idle',
        SIGNUP: 'signingUp',
        LOGIN: 'loggingIn'
      }
    }
  }
}, {
  services: {
    signupService: async (context, event) => {
      const { username, email, password } = event;
      
      // Check if user already exists
      const existingUser = await new Promise((resolve, reject) => {
        db.query('SELECT * FROM users WHERE email = ?', [email], (err, result) => {
          if (err) reject(err);
          else resolve(result[0]);
        });
      });

      if (existingUser) {
        throw new Error('User already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Create user
      const id = Math.random().toString(36).substr(2, 4);
      const user = await new Promise((resolve, reject) => {
        db.query(
          'INSERT INTO users (id, username, email, password) VALUES (?, ?, ?, ?)',
          [id, username, email, hashedPassword],
          (err, result) => {
            if (err) reject(err);
            else resolve({ id, username, email });
          }
        );
      });

      return user;
    },

    loginService: async (context, event) => {
      const { email, password } = event;
      
      // Find user
      const user = await new Promise((resolve, reject) => {
        db.query('SELECT * FROM users WHERE email = ?', [email], (err, result) => {
          if (err) reject(err);
          else resolve(result[0]);
        });
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        throw new Error('Invalid password');
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      return { user: { id: user.id, username: user.username, email: user.email }, token };
    },

    refreshTokenService: async (context, event) => {
      const { token } = event;
      
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const newToken = jwt.sign(
          { userId: decoded.userId, email: decoded.email },
          JWT_SECRET,
          { expiresIn: '24h' }
        );
        return { token: newToken };
      } catch (error) {
        throw new Error('Invalid token');
      }
    }
  },
  actions: {
    clearError: (context) => {
      context.error = null;
    },
    setUser: (context, event) => {
      context.user = event.output;
      context.error = null;
    },
    setUserAndToken: (context, event) => {
      context.user = event.output.user;
      context.token = event.output.token;
      context.error = null;
    },
    setToken: (context, event) => {
      context.token = event.output.token;
      context.error = null;
    },
    clearUser: (context) => {
      context.user = null;
      context.token = null;
      context.error = null;
    },
    setError: (context, event) => {
      context.error = event.data.message || 'An error occurred';
    }
  }
});

// User Management State Machine
const userMachine = createMachine({
  id: 'user',
  initial: 'idle',
  context: {
    users: [],
    currentUser: null,
    error: null
  },
  states: {
    idle: {
      on: {
        FETCH_USERS: 'loadingUsers',
        FETCH_USER: 'loadingUser',
        UPDATE_USER: 'updatingUser',
        DELETE_USER: 'deletingUser'
      }
    },
    loadingUsers: {
      invoke: {
        src: 'fetchUsersService',
        onDone: {
          target: 'usersLoaded',
          actions: 'setUsers'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      }
    },
    usersLoaded: {
      on: {
        FETCH_USERS: 'loadingUsers',
        FETCH_USER: 'loadingUser',
        UPDATE_USER: 'updatingUser',
        DELETE_USER: 'deletingUser'
      }
    },
    loadingUser: {
      invoke: {
        src: 'fetchUserService',
        onDone: {
          target: 'userLoaded',
          actions: 'setCurrentUser'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      }
    },
    userLoaded: {
      on: {
        UPDATE_USER: 'updatingUser',
        DELETE_USER: 'deletingUser'
      }
    },
    updatingUser: {
      invoke: {
        src: 'updateUserService',
        onDone: {
          target: 'userUpdated',
          actions: 'updateCurrentUser'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      }
    },
    userUpdated: {
      on: {
        FETCH_USERS: 'loadingUsers',
        FETCH_USER: 'loadingUser'
      }
    },
    deletingUser: {
      invoke: {
        src: 'deleteUserService',
        onDone: {
          target: 'userDeleted',
          actions: 'clearCurrentUser'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      }
    },
    userDeleted: {
      on: {
        FETCH_USERS: 'loadingUsers'
      }
    },
    error: {
      on: {
        RETRY: 'idle'
      }
    }
  }
}, {
  services: {
    fetchUsersService: async () => {
      return new Promise((resolve, reject) => {
        db.query('SELECT id, username, email FROM users', (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });
    },

    fetchUserService: async (context, event) => {
      const { id } = event;
      return new Promise((resolve, reject) => {
        db.query('SELECT id, username, email FROM users WHERE id = ?', [id], (err, result) => {
          if (err) reject(err);
          else resolve(result[0]);
        });
      });
    },

    updateUserService: async (context, event) => {
      const { id, username, email } = event;
      return new Promise((resolve, reject) => {
        db.query(
          'UPDATE users SET username = ?, email = ? WHERE id = ?',
          [username, email, id],
          (err, result) => {
            if (err) reject(err);
            else resolve({ id, username, email });
          }
        );
      });
    },

    deleteUserService: async (context, event) => {
      const { id } = event;
      return new Promise((resolve, reject) => {
        db.query('DELETE FROM users WHERE id = ?', [id], (err, result) => {
          if (err) reject(err);
          else resolve({ id });
        });
      });
    }
  },
  actions: {
    setUsers: (context, event) => {
      context.users = event.output;
      context.error = null;
    },
    setCurrentUser: (context, event) => {
      context.currentUser = event.output;
      context.error = null;
    },
    updateCurrentUser: (context, event) => {
      context.currentUser = event.output;
      context.error = null;
    },
    clearCurrentUser: (context) => {
      context.currentUser = null;
      context.error = null;
    },
    setError: (context, event) => {
      context.error = event.data.message || 'An error occurred';
    }
  }
});

// Product Management State Machine
const productMachine = createMachine({
  id: 'product',
  initial: 'idle',
  context: {
    products: [],
    currentProduct: null,
    error: null
  },
  states: {
    idle: {
      on: {
        FETCH_PRODUCTS: 'loadingProducts',
        FETCH_PRODUCT: 'loadingProduct',
        CREATE_PRODUCT: 'creatingProduct',
        UPDATE_PRODUCT: 'updatingProduct',
        DELETE_PRODUCT: 'deletingProduct'
      }
    },
    loadingProducts: {
      invoke: {
        src: 'fetchProductsService',
        onDone: {
          target: 'productsLoaded',
          actions: 'setProducts'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      }
    },
    productsLoaded: {
      on: {
        FETCH_PRODUCTS: 'loadingProducts',
        FETCH_PRODUCT: 'loadingProduct',
        CREATE_PRODUCT: 'creatingProduct',
        UPDATE_PRODUCT: 'updatingProduct',
        DELETE_PRODUCT: 'deletingProduct'
      }
    },
    loadingProduct: {
      invoke: {
        src: 'fetchProductService',
        onDone: {
          target: 'productLoaded',
          actions: 'setCurrentProduct'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      }
    },
    productLoaded: {
      on: {
        UPDATE_PRODUCT: 'updatingProduct',
        DELETE_PRODUCT: 'deletingProduct'
      }
    },
    creatingProduct: {
      invoke: {
        src: 'createProductService',
        onDone: {
          target: 'productCreated',
          actions: 'addProduct'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      }
    },
    productCreated: {
      on: {
        FETCH_PRODUCTS: 'loadingProducts'
      }
    },
    updatingProduct: {
      invoke: {
        src: 'updateProductService',
        onDone: {
          target: 'productUpdated',
          actions: 'updateCurrentProduct'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      }
    },
    productUpdated: {
      on: {
        FETCH_PRODUCTS: 'loadingProducts',
        FETCH_PRODUCT: 'loadingProduct'
      }
    },
    deletingProduct: {
      invoke: {
        src: 'deleteProductService',
        onDone: {
          target: 'productDeleted',
          actions: 'removeProduct'
        },
        onError: {
          target: 'error',
          actions: 'setError'
        }
      }
    },
    productDeleted: {
      on: {
        FETCH_PRODUCTS: 'loadingProducts'
      }
    },
    error: {
      on: {
        RETRY: 'idle'
      }
    }
  }
}, {
  services: {
    fetchProductsService: async () => {
      return new Promise((resolve, reject) => {
        db.query('SELECT * FROM products', (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });
    },

    fetchProductService: async (context, event) => {
      const { id } = event;
      return new Promise((resolve, reject) => {
        db.query('SELECT * FROM products WHERE id = ?', [id], (err, result) => {
          if (err) reject(err);
          else resolve(result[0]);
        });
      });
    },

    createProductService: async (context, event) => {
      const { name, description, price, category } = event;
      const id = Math.random().toString(36).substr(2, 4);
      return new Promise((resolve, reject) => {
        db.query(
          'INSERT INTO products (id, name, description, price, category) VALUES (?, ?, ?, ?, ?)',
          [id, name, description, price, category],
          (err, result) => {
            if (err) reject(err);
            else resolve({ id, name, description, price, category });
          }
        );
      });
    },

    updateProductService: async (context, event) => {
      const { id, name, description, price, category } = event;
      return new Promise((resolve, reject) => {
        db.query(
          'UPDATE products SET name = ?, description = ?, price = ?, category = ? WHERE id = ?',
          [name, description, price, category, id],
          (err, result) => {
            if (err) reject(err);
            else resolve({ id, name, description, price, category });
          }
        );
      });
    },

    deleteProductService: async (context, event) => {
      const { id } = event;
      return new Promise((resolve, reject) => {
        db.query('DELETE FROM products WHERE id = ?', [id], (err, result) => {
          if (err) reject(err);
          else resolve({ id });
        });
      });
    }
  },
  actions: {
    setProducts: (context, event) => {
      context.products = event.output;
      context.error = null;
    },
    setCurrentProduct: (context, event) => {
      context.currentProduct = event.output;
      context.error = null;
    },
    addProduct: (context, event) => {
      context.products.push(event.output);
      context.error = null;
    },
    updateCurrentProduct: (context, event) => {
      context.currentProduct = event.output;
      context.error = null;
    },
    removeProduct: (context, event) => {
      context.products = context.products.filter(p => p.id !== event.output.id);
      context.error = null;
    },
    setError: (context, event) => {
      context.error = event.data.message || 'An error occurred';
    }
  }
});

// Create machine instances
const authService = interpret(authMachine).start();
const userService = interpret(userMachine).start();
const productService = interpret(productMachine).start();

// Middleware for authentication
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Export machines and middleware
module.exports = {
  authService,
  userService,
  productService,
  authenticateToken,
  JWT_SECRET
}; 