const axios = require('axios');

const API_BASE = 'http://localhost:3001';

class APIFSMTest {
  constructor() {
    this.results = [];
    this.authToken = null;
  }

  logResult(test, passed, details = '') {
    const result = { test, passed, details, timestamp: new Date() };
    this.results.push(result);
    console.log(`${passed ? '✅' : '❌'} ${test}${details ? ` - ${details}` : ''}`);
  }

  async testAuthEndpoints() {
    console.log('\n🔐 Testing Authentication Endpoints...');
    
    try {
      // Test signup
      const signupResponse = await axios.post(`${API_BASE}/auth/signup`, {
        username: 'apitestuser',
        email: 'apitest@example.com',
        password: 'password123'
      });
      this.logResult('Signup endpoint works', signupResponse.status === 201);
    } catch (error) {
      this.logResult('Signup endpoint handles existing user', error.response?.status === 400);
    }

    try {
      // Test login
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'apitest@example.com',
        password: 'password123'
      });
      this.logResult('Login endpoint works', loginResponse.status === 200);
      this.logResult('Login returns token', !!loginResponse.data.token);
      this.authToken = loginResponse.data.token;
    } catch (error) {
      this.logResult('Login endpoint works', false, error.message);
    }

    try {
      // Test logout
      const logoutResponse = await axios.post(`${API_BASE}/auth/logout`, {}, {
        headers: { Authorization: `Bearer ${this.authToken}` }
      });
      this.logResult('Logout endpoint works', logoutResponse.status === 200);
    } catch (error) {
      this.logResult('Logout endpoint works', false, error.message);
    }
  }

  async testFSMEndpoints() {
    console.log('\n🔄 Testing FSM Endpoints...');
    
    try {
      // Test users endpoint
      const usersResponse = await axios.get(`${API_BASE}/fsm/users`, {
        headers: { Authorization: `Bearer ${this.authToken}` }
      });
      this.logResult('FSM users endpoint works', usersResponse.status === 200);
      this.logResult('Users endpoint returns data', Array.isArray(usersResponse.data));
    } catch (error) {
      this.logResult('FSM users endpoint works', false, error.message);
    }

    try {
      // Test products endpoint
      const productsResponse = await axios.get(`${API_BASE}/fsm/products`);
      this.logResult('FSM products endpoint works', productsResponse.status === 200);
      this.logResult('Products endpoint returns data', Array.isArray(productsResponse.data));
    } catch (error) {
      this.logResult('FSM products endpoint works', false, error.message);
    }
  }

  async testStateEndpoints() {
    console.log('\n📊 Testing State Endpoints...');
    
    try {
      // Test auth state
      const authStateResponse = await axios.get(`${API_BASE}/fsm/state/auth`);
      this.logResult('Auth state endpoint works', authStateResponse.status === 200);
      this.logResult('Auth state returns valid data', !!authStateResponse.data.state);
    } catch (error) {
      this.logResult('Auth state endpoint works', false, error.message);
    }

    try {
      // Test user state
      const userStateResponse = await axios.get(`${API_BASE}/fsm/state/user`);
      this.logResult('User state endpoint works', userStateResponse.status === 200);
      this.logResult('User state returns valid data', !!userStateResponse.data.state);
    } catch (error) {
      this.logResult('User state endpoint works', false, error.message);
    }

    try {
      // Test product state
      const productStateResponse = await axios.get(`${API_BASE}/fsm/state/product`);
      this.logResult('Product state endpoint works', productStateResponse.status === 200);
      this.logResult('Product state returns valid data', !!productStateResponse.data.state);
    } catch (error) {
      this.logResult('Product state endpoint works', false, error.message);
    }
  }

  async testHealthEndpoint() {
    console.log('\n🏥 Testing Health Endpoint...');
    
    try {
      const healthResponse = await axios.get(`${API_BASE}/health`);
      this.logResult('Health endpoint works', healthResponse.status === 200);
      this.logResult('Health endpoint returns FSM status', !!healthResponse.data.fsm);
    } catch (error) {
      this.logResult('Health endpoint works', false, error.message);
    }
  }

  generateReport() {
    const total = this.results.length;
    const passed = this.results.filter(r => r.passed).length;
    const failed = total - passed;
    const successRate = ((passed / total) * 100).toFixed(2);

    console.log('\n📋 API FSM Test Report');
    console.log('='.repeat(40));
    console.log(`Total Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Success Rate: ${successRate}%`);

    return { total, passed, failed, successRate: parseFloat(successRate) };
  }

  async runTests() {
    console.log('🧪 Starting API FSM Tests...\n');
    
    await this.testAuthEndpoints();
    await this.testFSMEndpoints();
    await this.testStateEndpoints();
    await this.testHealthEndpoint();
    
    const report = this.generateReport();
    
    if (report.successRate >= 90) {
      console.log('\n🎉 FSM API integration is working excellently!');
    } else if (report.successRate >= 75) {
      console.log('\n✅ FSM API integration is working well with minor issues.');
    } else {
      console.log('\n⚠️ FSM API integration has significant issues that need attention.');
    }
    
    return report;
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  const apiTest = new APIFSMTest();
  apiTest.runTests().catch(console.error);
}

module.exports = APIFSMTest; 