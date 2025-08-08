#!/usr/bin/env node

const FSMVerifier = require('./fsm_verification');
const APIFSMTest = require('./api_fsm_test');

class ComprehensiveFSMVerification {
  constructor() {
    this.results = {
      internal: null,
      api: null,
      overall: null
    };
  }

  async runInternalTests() {
    console.log('🔧 Running Internal FSM Tests...');
    const verifier = new FSMVerifier();
    this.results.internal = await verifier.runVerification();
    return this.results.internal;
  }

  async runAPITests() {
    console.log('\n🌐 Running API FSM Tests...');
    const apiTest = new APIFSMTest();
    this.results.api = await apiTest.runTests();
    return this.results.api;
  }

  generateOverallReport() {
    const internal = this.results.internal;
    const api = this.results.api;
    
    if (!internal || !api) {
      console.log('❌ Some tests failed to run');
      return;
    }

    const overallSuccessRate = ((internal.successRate + api.successRate) / 2).toFixed(2);
    
    console.log('\n🎯 COMPREHENSIVE FSM VERIFICATION REPORT');
    console.log('='.repeat(50));
    console.log(`Internal FSM Tests: ${internal.successRate}% (${internal.passed}/${internal.total})`);
    console.log(`API Integration Tests: ${api.successRate}% (${api.passed}/${api.total})`);
    console.log(`Overall Success Rate: ${overallSuccessRate}%`);
    
    this.results.overall = {
      internal,
      api,
      overallSuccessRate: parseFloat(overallSuccessRate)
    };

    // Provide recommendations
    console.log('\n📋 Recommendations:');
    
    if (overallSuccessRate >= 95) {
      console.log('🎉 Excellent! Your FSM is working perfectly.');
      console.log('✅ Ready for production use.');
    } else if (overallSuccessRate >= 85) {
      console.log('✅ Good! Your FSM is working well.');
      console.log('🔧 Minor improvements recommended.');
    } else if (overallSuccessRate >= 70) {
      console.log('⚠️ Fair! Your FSM has some issues.');
      console.log('🔧 Review failed tests and fix issues.');
    } else {
      console.log('❌ Poor! Your FSM has significant issues.');
      console.log('🚨 Immediate attention required.');
    }

    // Save detailed report
    const fs = require('fs');
    const reportData = {
      timestamp: new Date().toISOString(),
      summary: this.results.overall,
      details: {
        internal: this.results.internal,
        api: this.results.api
      }
    };

    fs.writeFileSync('comprehensive_fsm_report.json', JSON.stringify(reportData, null, 2));
    console.log('\n📄 Detailed report saved to: comprehensive_fsm_report.json');

    return this.results.overall;
  }

  async runAllVerifications() {
    console.log('🚀 Starting Comprehensive FSM Verification...\n');
    
    try {
      await this.runInternalTests();
      await this.runAPITests();
      const overallReport = this.generateOverallReport();
      
      console.log('\n✅ Verification complete!');
      return overallReport;
    } catch (error) {
      console.error('❌ Verification failed:', error.message);
      throw error;
    }
  }
}

// Command line interface
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
FSM Verification Tool

Usage:
  node verify_fsm.js [options]

Options:
  --internal-only    Run only internal FSM tests
  --api-only         Run only API integration tests
  --help, -h         Show this help message

Examples:
  node verify_fsm.js                    # Run all tests
  node verify_fsm.js --internal-only    # Run only internal tests
  node verify_fsm.js --api-only         # Run only API tests
    `);
    return;
  }

  const verification = new ComprehensiveFSMVerification();
  
  if (args.includes('--internal-only')) {
    await verification.runInternalTests();
  } else if (args.includes('--api-only')) {
    await verification.runAPITests();
  } else {
    await verification.runAllVerifications();
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = ComprehensiveFSMVerification; 