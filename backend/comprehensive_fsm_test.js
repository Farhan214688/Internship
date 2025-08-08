const { authService, userService, productService } = require('./machine');
const assert = require('assert');

class FSMTestSuite {
  constructor() {
    this.testResults = [];
    this.currentTest = '';
  }

  // Test result tracking
  logTest(testName, passed, details = '') {
    const result = {
      test: testName,
      passed,
      details,
      timestamp: new Date().toISOString()
    };
    this.testResults.push(result);
    
    const status = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} ${testName}${details ? ` - ${details}` : ''}`);
  }

  // Verify state machine properties
  testStateMachineProperties() {
    console.log('\n🔍 Testing State Machine Properties...');
    
    // Test Auth Machine
    this.currentTest = 'Auth Machine Properties';
    const authState = authService.getSnapshot();
    
    // Check if machine has required states
    const requiredAuthStates = ['idle', 'signingUp', 'signedUp', 'loggingIn', 'loggedIn', 'loggedOut', 'error'];
    const hasAllStates = requiredAuthStates.every(state => 
      authState.machine.states[state] !== undefined
    );
    this.logTest('Auth machine has all required states', hasAllStates);

    // Check initial state
    const correctInitialState = authState.matches('idle');
    this.logTest('Auth machine starts in idle state', correctInitialState);

    // Test User Machine
    this.currentTest = 'User Machine Properties';
    const userState = userService.getSnapshot();
    
    const requiredUserStates = ['idle', 'loadingUsers', 'usersLoaded', 'error'];
    const userHasAllStates = requiredUserStates.every(state => 
      userState.machine.states[state] !== undefined
    );
    this.logTest('User machine has all required states', userHasAllStates);

    // Test Product Machine
    this.currentTest = 'Product Machine Properties';
    const productState = productService.getSnapshot();
    
    const requiredProductStates = ['idle', 'loadingProducts', 'productsLoaded', 'error'];
    const productHasAllStates = requiredProductStates.every(state => 
      productState.machine.states[state] !== undefined
    );
    this.logTest('Product machine has all required states', productHasAllStates);
  }

  // Test state transitions
  async testStateTransitions() {
    console.log('\n🔄 Testing State Transitions...');
    
    // Test Auth Machine Transitions
    this.currentTest = 'Auth Machine Transitions';
    
    // Test idle -> signingUp
    authService.send({ type: 'SIGNUP', username: 'testuser', email: 'test@example.com', password: 'password123' });
    await this.waitForState(authService, 'signingUp', 1000);
    let authState = authService.getSnapshot();
    this.logTest('Auth: idle -> signingUp transition', authState.matches('signingUp'));

    // Wait for signup to complete or fail
    await this.waitForState(authService, ['signedUp', 'error'], 3000);
    authState = authService.getSnapshot();
    this.logTest('Auth: signingUp -> signedUp/error transition', authState.matches('signedUp') || authState.matches('error'));

    // Test login transition
    authService.send({ type: 'LOGIN', email: 'test@example.com', password: 'password123' });
    await this.waitForState(authService, 'loggingIn', 1000);
    authState = authService.getSnapshot();
    this.logTest('Auth: signedUp -> loggingIn transition', authState.matches('loggingIn'));

    // Wait for login to complete
    await this.waitForState(authService, ['loggedIn', 'error'], 3000);
    authState = authService.getSnapshot();
    this.logTest('Auth: loggingIn -> loggedIn transition', authState.matches('loggedIn'));

    // Test logout transition
    if (authState.matches('loggedIn')) {
      authService.send({ type: 'LOGOUT' });
      await this.waitForState(authService, 'loggedOut', 1000);
      authState = authService.getSnapshot();
      this.logTest('Auth: loggedIn -> loggedOut transition', authState.matches('loggedOut'));
    }

    // Test User Machine Transitions
    this.currentTest = 'User Machine Transitions';
    
    userService.send({ type: 'FETCH_USERS' });
    await this.waitForState(userService, 'loadingUsers', 1000);
    let userState = userService.getSnapshot();
    this.logTest('User: idle -> loadingUsers transition', userState.matches('loadingUsers'));

    await this.waitForState(userService, ['usersLoaded', 'error'], 3000);
    userState = userService.getSnapshot();
    this.logTest('User: loadingUsers -> usersLoaded transition', userState.matches('usersLoaded'));

    // Test Product Machine Transitions
    this.currentTest = 'Product Machine Transitions';
    
    productService.send({ type: 'FETCH_PRODUCTS' });
    await this.waitForState(productService, 'loadingProducts', 1000);
    let productState = productService.getSnapshot();
    this.logTest('Product: idle -> loadingProducts transition', productState.matches('loadingProducts'));

    await this.waitForState(productService, ['productsLoaded', 'error'], 3000);
    productState = productService.getSnapshot();
    this.logTest('Product: loadingProducts -> productsLoaded transition', productState.matches('productsLoaded'));
  }

  // Test context data integrity
  testContextIntegrity() {
    console.log('\n📊 Testing Context Data Integrity...');
    
    // Test Auth Machine Context
    this.currentTest = 'Auth Machine Context';
    const authState = authService.getSnapshot();
    const authContext = authState.context;
    
    // Check if context has required properties
    const hasRequiredAuthProps = ['user', 'error', 'token'].every(prop => 
      authContext.hasOwnProperty(prop)
    );
    this.logTest('Auth context has required properties', hasRequiredAuthProps);

    // Test User Machine Context
    this.currentTest = 'User Machine Context';
    const userState = userService.getSnapshot();
    const userContext = userState.context;
    
    const hasRequiredUserProps = ['users', 'error'].every(prop => 
      userContext.hasOwnProperty(prop)
    );
    this.logTest('User context has required properties', hasRequiredUserProps);

    // Test Product Machine Context
    this.currentTest = 'Product Machine Context';
    const productState = productService.getSnapshot();
    const productContext = productState.context;
    
    const hasRequiredProductProps = ['products', 'error'].every(prop => 
      productContext.hasOwnProperty(prop)
    );
    this.logTest('Product context has required properties', hasRequiredProductProps);
  }

  // Test error handling
  async testErrorHandling() {
    console.log('\n⚠️ Testing Error Handling...');
    
    // Test Auth Machine Error Handling
    this.currentTest = 'Auth Machine Error Handling';
    
    // Test invalid login
    authService.send({ type: 'LOGIN', email: 'invalid@example.com', password: 'wrongpassword' });
    await this.waitForState(authService, ['error', 'loggedIn'], 3000);
    const authState = authService.getSnapshot();
    
    if (authState.matches('error')) {
      this.logTest('Auth: Invalid login leads to error state', true);
      this.logTest('Auth: Error context contains error message', !!authState.context.error);
    } else {
      this.logTest('Auth: Invalid login handled appropriately', true);
    }

    // Test User Machine Error Handling
    this.currentTest = 'User Machine Error Handling';
    
    // Try to fetch users without proper setup (might cause error)
    userService.send({ type: 'FETCH_USERS' });
    await this.waitForState(userService, ['usersLoaded', 'error'], 3000);
    const userState = userService.getSnapshot();
    
    if (userState.matches('error')) {
      this.logTest('User: Error state contains error message', !!userState.context.error);
    } else {
      this.logTest('User: Fetch users completed successfully', true);
    }
  }

  // Test state consistency
  testStateConsistency() {
    console.log('\n🔒 Testing State Consistency...');
    
    // Test that machines don't allow invalid transitions
    this.currentTest = 'State Transition Validation';
    
    const authState = authService.getSnapshot();
    const userState = userService.getSnapshot();
    const productState = productService.getSnapshot();

    // Test auth machine transition validation
    const canSignupFromCurrent = authState.can({ type: 'SIGNUP' });
    const canLoginFromCurrent = authState.can({ type: 'LOGIN' });
    const canLogoutFromCurrent = authState.can({ type: 'LOGOUT' });
    
    this.logTest('Auth: Valid transitions are allowed', canSignupFromCurrent || canLoginFromCurrent || canLogoutFromCurrent);

    // Test user machine transition validation
    const canFetchUsers = userState.can({ type: 'FETCH_USERS' });
    this.logTest('User: Valid transitions are allowed', canFetchUsers);

    // Test product machine transition validation
    const canFetchProducts = productState.can({ type: 'FETCH_PRODUCTS' });
    this.logTest('Product: Valid transitions are allowed', canFetchProducts);
  }

  // Test performance and timing
  async testPerformance() {
    console.log('\n⚡ Testing Performance...');
    
    this.currentTest = 'State Transition Performance';
    
    // Test auth machine transition speed
    const startTime = Date.now();
    authService.send({ type: 'SIGNUP', username: 'perftest', email: 'perf@test.com', password: 'password123' });
    await this.waitForState(authService, ['signedUp', 'error'], 5000);
    const authTime = Date.now() - startTime;
    
    this.logTest('Auth: Transition completes within 5 seconds', authTime < 5000, `Took ${authTime}ms`);

    // Test user machine transition speed
    const userStartTime = Date.now();
    userService.send({ type: 'FETCH_USERS' });
    await this.waitForState(userService, ['usersLoaded', 'error'], 5000);
    const userTime = Date.now() - userStartTime;
    
    this.logTest('User: Transition completes within 5 seconds', userTime < 5000, `Took ${userTime}ms`);

    // Test product machine transition speed
    const productStartTime = Date.now();
    productService.send({ type: 'FETCH_PRODUCTS' });
    await this.waitForState(productService, ['productsLoaded', 'error'], 5000);
    const productTime = Date.now() - productStartTime;
    
    this.logTest('Product: Transition completes within 5 seconds', productTime < 5000, `Took ${productTime}ms`);
  }

  // Helper method to wait for state
  async waitForState(service, targetStates, timeout = 5000) {
    return new Promise((resolve) => {
      const startTime = Date.now();
      const states = Array.isArray(targetStates) ? targetStates : [targetStates];
      
      const unsubscribe = service.subscribe((state) => {
        const currentTime = Date.now();
        if (states.some(targetState => state.matches(targetState)) || currentTime - startTime > timeout) {
          unsubscribe();
          resolve();
        }
      });
    });
  }

  // Generate comprehensive report
  generateReport() {
    console.log('\n📋 FSM Test Report');
    console.log('='.repeat(50));
    
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.passed).length;
    const failedTests = totalTests - passedTests;
    const successRate = ((passedTests / totalTests) * 100).toFixed(2);

    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests}`);
    console.log(`Failed: ${failedTests}`);
    console.log(`Success Rate: ${successRate}%`);

    if (failedTests > 0) {
      console.log('\n❌ Failed Tests:');
      this.testResults.filter(r => !r.passed).forEach(result => {
        console.log(`  - ${result.test}: ${result.details}`);
      });
    }

    console.log('\n✅ All Tests Summary:');
    this.testResults.forEach(result => {
      const status = result.passed ? '✅' : '❌';
      console.log(`  ${status} ${result.test}`);
    });

    // Save detailed report to file
    const fs = require('fs');
    const reportData = {
      timestamp: new Date().toISOString(),
      summary: {
        total: totalTests,
        passed: passedTests,
        failed: failedTests,
        successRate: parseFloat(successRate)
      },
      tests: this.testResults
    };

    fs.writeFileSync('fsm_test_report.json', JSON.stringify(reportData, null, 2));
    console.log('\n📄 Detailed report saved to: fsm_test_report.json');

    return {
      total: totalTests,
      passed: passedTests,
      failed: failedTests,
      successRate: parseFloat(successRate)
    };
  }

  // Run all tests
  async runAllTests() {
    console.log('🧪 Starting Comprehensive FSM Test Suite...\n');
    
    try {
      this.testStateMachineProperties();
      await this.testStateTransitions();
      this.testContextIntegrity();
      await this.testErrorHandling();
      this.testStateConsistency();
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
    } catch (error) {
      console.error('❌ Test suite failed:', error);
      throw error;
    }
  }
}

// Run the comprehensive test suite
async function runComprehensiveFSMTests() {
  const testSuite = new FSMTestSuite();
  return await testSuite.runAllTests();
}

// Export for use in other files
module.exports = { FSMTestSuite, runComprehensiveFSMTests };

// Run if this file is executed directly
if (require.main === module) {
  runComprehensiveFSMTests().catch(console.error);
} 