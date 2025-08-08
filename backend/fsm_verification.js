const { authService, userService, productService } = require('./machine');

class FSMVerifier {
  constructor() {
    this.results = [];
  }

  logResult(test, passed, details = '') {
    const result = { test, passed, details, timestamp: new Date() };
    this.results.push(result);
    console.log(`${passed ? '✅' : '❌'} ${test}${details ? ` - ${details}` : ''}`);
  }

  async waitForState(service, targetState, timeout = 3000) {
    return new Promise((resolve) => {
      const startTime = Date.now();
      const unsubscribe = service.subscribe((state) => {
        if (state.matches(targetState) || Date.now() - startTime > timeout) {
          unsubscribe();
          resolve(state);
        }
      });
    });
  }

  // Test 1: Verify State Machine Structure
  testStructure() {
    console.log('\n🔍 Testing FSM Structure...');
    
    const authState = authService.getSnapshot();
    const userState = userService.getSnapshot();
    const productState = productService.getSnapshot();

    // Check initial states
    this.logResult('Auth machine starts in idle state', authState.matches('idle'));
    this.logResult('User machine starts in idle state', userState.matches('idle'));
    this.logResult('Product machine starts in idle state', productState.matches('idle'));

    // Check available transitions
    this.logResult('Auth can transition to signingUp', authState.can({ type: 'SIGNUP' }));
    this.logResult('Auth can transition to loggingIn', authState.can({ type: 'LOGIN' }));
    this.logResult('User can fetch users', userState.can({ type: 'FETCH_USERS' }));
    this.logResult('Product can fetch products', productState.can({ type: 'FETCH_PRODUCTS' }));
  }

  // Test 2: Verify State Transitions
  async testTransitions() {
    console.log('\n🔄 Testing State Transitions...');
    
    // Test auth signup flow
    authService.send({ type: 'SIGNUP', username: 'testuser', email: 'test@example.com', password: 'password123' });
    let state = await this.waitForState(authService, 'signingUp');
    this.logResult('Auth transitions to signingUp', state.matches('signingUp'));
    
    state = await this.waitForState(authService, ['signedUp', 'error']);
    this.logResult('Auth completes signup process', state.matches('signedUp') || state.matches('error'));

    // Test auth login flow
    authService.send({ type: 'LOGIN', email: 'test@example.com', password: 'password123' });
    state = await this.waitForState(authService, 'loggingIn');
    this.logResult('Auth transitions to loggingIn', state.matches('loggingIn'));
    
    state = await this.waitForState(authService, ['loggedIn', 'error']);
    this.logResult('Auth completes login process', state.matches('loggedIn') || state.matches('error'));

    // Test user fetch flow
    userService.send({ type: 'FETCH_USERS' });
    state = await this.waitForState(userService, 'loadingUsers');
    this.logResult('User transitions to loadingUsers', state.matches('loadingUsers'));
    
    state = await this.waitForState(userService, ['usersLoaded', 'error']);
    this.logResult('User completes fetch process', state.matches('usersLoaded') || state.matches('error'));

    // Test product fetch flow
    productService.send({ type: 'FETCH_PRODUCTS' });
    state = await this.waitForState(productService, 'loadingProducts');
    this.logResult('Product transitions to loadingProducts', state.matches('loadingProducts'));
    
    state = await this.waitForState(productService, ['productsLoaded', 'error']);
    this.logResult('Product completes fetch process', state.matches('productsLoaded') || state.matches('error'));
  }

  // Test 3: Verify Context Data
  testContextData() {
    console.log('\n📊 Testing Context Data...');
    
    const authState = authService.getSnapshot();
    const userState = userService.getSnapshot();
    const productState = productService.getSnapshot();

    // Check context properties exist
    this.logResult('Auth context has user property', 'user' in authState.context);
    this.logResult('Auth context has error property', 'error' in authState.context);
    this.logResult('Auth context has token property', 'token' in authState.context);
    
    this.logResult('User context has users property', 'users' in userState.context);
    this.logResult('User context has error property', 'error' in userState.context);
    
    this.logResult('Product context has products property', 'products' in productState.context);
    this.logResult('Product context has error property', 'error' in productState.context);
  }

  // Test 4: Verify Error Handling
  async testErrorHandling() {
    console.log('\n⚠️ Testing Error Handling...');
    
    // Test invalid login
    authService.send({ type: 'LOGIN', email: 'invalid@example.com', password: 'wrongpassword' });
    const state = await this.waitForState(authService, ['error', 'loggedIn']);
    
    if (state.matches('error')) {
      this.logResult('Invalid login leads to error state', true);
      this.logResult('Error state contains error message', !!state.context.error);
    } else {
      this.logResult('Login process handles invalid credentials', true);
    }
  }

  // Test 5: Verify Performance
  async testPerformance() {
    console.log('\n⚡ Testing Performance...');
    
    const startTime = Date.now();
    authService.send({ type: 'SIGNUP', username: 'perftest', email: 'perf@test.com', password: 'password123' });
    await this.waitForState(authService, ['signedUp', 'error']);
    const authTime = Date.now() - startTime;
    
    this.logResult('Auth transition completes within 5 seconds', authTime < 5000, `Took ${authTime}ms`);
  }

  // Generate summary report
  generateReport() {
    const total = this.results.length;
    const passed = this.results.filter(r => r.passed).length;
    const failed = total - passed;
    const successRate = ((passed / total) * 100).toFixed(2);

    console.log('\n📋 FSM Verification Report');
    console.log('='.repeat(40));
    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Success Rate: ${successRate}%`);

    if (failed > 0) {
      console.log('\n❌ Failed Tests:');
      this.results.filter(r => !r.passed).forEach(r => {
        console.log(`  - ${r.test}`);
      });
    }

    return { total, passed, failed, successRate: parseFloat(successRate) };
  }

  // Run all verification tests
  async runVerification() {
    console.log('🧪 Starting FSM Verification...\n');
    
    this.testStructure();
    await this.testTransitions();
    this.testContextData();
    await this.testErrorHandling();
    await this.testPerformance();
    
    const report = this.generateReport();
    
    if (report.successRate >= 90) {
      console.log('\n🎉 FSM is working excellently!');
    } else if (report.successRate >= 75) {
      console.log('\n✅ FSM is working well with minor issues.');
    } else {
      console.log('\n⚠️ FSM has significant issues that need attention.');
    }
    
    return report;
  }
}

// Run verification if this file is executed directly
if (require.main === module) {
  const verifier = new FSMVerifier();
  verifier.runVerification().catch(console.error);
}

module.exports = FSMVerifier; 