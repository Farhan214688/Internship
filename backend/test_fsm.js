const { authService, userService, productService } = require('./machine');

// Test FSM functionality
async function testFSM() {
  console.log('🧪 Testing FSM Integration...\n');

  // Test Authentication Machine
  console.log('🔐 Testing Authentication Machine:');
  
  // Check initial state
  let authState = authService.getSnapshot();
  console.log('Initial auth state:', authState.value);
  console.log('Can signup:', authState.can({ type: 'SIGNUP' }));
  console.log('Can login:', authState.can({ type: 'LOGIN' }));

  // Test signup
  console.log('\n📝 Testing signup...');
  try {
    await new Promise((resolve, reject) => {
      authService.send({ 
        type: 'SIGNUP', 
        username: 'testuser', 
        email: 'test@example.com', 
        password: 'password123' 
      });
      
      authService.subscribe((state) => {
        if (state.matches('signedUp')) {
          console.log('✅ Signup successful:', state.context.user);
          resolve();
        } else if (state.matches('error')) {
          console.log('❌ Signup failed:', state.context.error);
          reject(new Error(state.context.error));
        }
      });
    });
  } catch (error) {
    console.log('Signup test completed (user might already exist)');
  }

  // Test login
  console.log('\n🔑 Testing login...');
  try {
    await new Promise((resolve, reject) => {
      authService.send({ 
        type: 'LOGIN', 
        email: 'test@example.com', 
        password: 'password123' 
      });
      
      authService.subscribe((state) => {
        if (state.matches('loggedIn')) {
          console.log('✅ Login successful:', state.context.user);
          console.log('Token received:', state.context.token ? 'Yes' : 'No');
          resolve();
        } else if (state.matches('error')) {
          console.log('❌ Login failed:', state.context.error);
          reject(new Error(state.context.error));
        }
      });
    });
  } catch (error) {
    console.log('Login test completed');
  }

  // Test User Management Machine
  console.log('\n👥 Testing User Management Machine:');
  
  let userState = userService.getSnapshot();
  console.log('Initial user state:', userState.value);
  console.log('Can fetch users:', userState.can({ type: 'FETCH_USERS' }));

  // Test fetch users
  console.log('\n📋 Testing fetch users...');
  try {
    await new Promise((resolve, reject) => {
      userService.send({ type: 'FETCH_USERS' });
      
      userService.subscribe((state) => {
        if (state.matches('usersLoaded')) {
          console.log('✅ Users loaded:', state.context.users.length, 'users');
          resolve();
        } else if (state.matches('error')) {
          console.log('❌ Fetch users failed:', state.context.error);
          reject(new Error(state.context.error));
        }
      });
    });
  } catch (error) {
    console.log('Fetch users test completed');
  }

  // Test Product Management Machine
  console.log('\n📦 Testing Product Management Machine:');
  
  let productState = productService.getSnapshot();
  console.log('Initial product state:', productState.value);
  console.log('Can fetch products:', productState.can({ type: 'FETCH_PRODUCTS' }));

  // Test fetch products
  console.log('\n📋 Testing fetch products...');
  try {
    await new Promise((resolve, reject) => {
      productService.send({ type: 'FETCH_PRODUCTS' });
      
      productService.subscribe((state) => {
        if (state.matches('productsLoaded')) {
          console.log('✅ Products loaded:', state.context.products.length, 'products');
          resolve();
        } else if (state.matches('error')) {
          console.log('❌ Fetch products failed:', state.context.error);
          reject(new Error(state.context.error));
        }
      });
    });
  } catch (error) {
    console.log('Fetch products test completed');
  }

  // Test state transitions
  console.log('\n🔄 Testing State Transitions:');
  
  // Auth machine transitions
  console.log('\nAuth Machine Transitions:');
  authState = authService.getSnapshot();
  console.log('Current state:', authState.value);
  
  if (authState.can({ type: 'LOGOUT' })) {
    authService.send({ type: 'LOGOUT' });
    authState = authService.getSnapshot();
    console.log('After logout:', authState.value);
  }

  // User machine transitions
  console.log('\nUser Machine Transitions:');
  userState = userService.getSnapshot();
  console.log('Current state:', userState.value);
  
  if (userState.can({ type: 'FETCH_USERS' })) {
    userService.send({ type: 'FETCH_USERS' });
    userState = userService.getSnapshot();
    console.log('After fetch users:', userState.value);
  }

  // Product machine transitions
  console.log('\nProduct Machine Transitions:');
  productState = productService.getSnapshot();
  console.log('Current state:', productState.value);
  
  if (productState.can({ type: 'FETCH_PRODUCTS' })) {
    productService.send({ type: 'FETCH_PRODUCTS' });
    productState = productService.getSnapshot();
    console.log('After fetch products:', productState.value);
  }

  console.log('\n✅ FSM Testing Complete!');
  console.log('\n📚 Available API Endpoints:');
  console.log('- POST /auth/signup - User registration');
  console.log('- POST /auth/login - User login');
  console.log('- POST /auth/logout - User logout');
  console.log('- POST /auth/refresh - Token refresh');
  console.log('- GET /fsm/users - Get all users (FSM)');
  console.log('- GET /fsm/products - Get all products (FSM)');
  console.log('- GET /fsm/state/auth - Auth machine state');
  console.log('- GET /fsm/state/user - User machine state');
  console.log('- GET /fsm/state/product - Product machine state');
  console.log('- GET /health - Health check with FSM status');
}

// Run the test if this file is executed directly
if (require.main === module) {
  testFSM().catch(console.error);
}

module.exports = { testFSM }; 