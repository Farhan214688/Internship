const { authService, userService, productService } = require('./machine');

class FSMMonitor {
  constructor() {
    this.alerts = [];
    this.monitoring = false;
    this.stats = {
      authTransitions: 0,
      userTransitions: 0,
      productTransitions: 0,
      errors: 0,
      startTime: null
    };
  }

  addAlert(severity, message, details = {}) {
    const alert = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      severity, // 'info', 'warning', 'error'
      message,
      details
    };
    this.alerts.push(alert);
    console.log(`[${severity.toUpperCase()}] ${message}`);
  }

  startMonitoring() {
    if (this.monitoring) {
      console.log('⚠️ Monitoring is already running');
      return;
    }

    this.monitoring = true;
    this.stats.startTime = new Date();
    console.log('🔍 Starting FSM Monitoring...\n');

    // Monitor Auth Machine
    authService.subscribe((state) => {
      this.stats.authTransitions++;
      console.log(`🔐 Auth State: ${state.value} | Context: ${JSON.stringify(state.context, null, 2)}`);
      
      // Check for potential issues
      if (state.matches('error')) {
        this.stats.errors++;
        this.addAlert('error', 'Auth machine entered error state', {
          error: state.context.error,
          previousState: state.history?.value
        });
      }
      
      if (state.matches('loggingIn') && this.stats.authTransitions > 10) {
        this.addAlert('warning', 'Multiple login attempts detected', {
          transitionCount: this.stats.authTransitions
        });
      }
    });

    // Monitor User Machine
    userService.subscribe((state) => {
      this.stats.userTransitions++;
      console.log(`👥 User State: ${state.value} | Context: ${JSON.stringify(state.context, null, 2)}`);
      
      if (state.matches('error')) {
        this.stats.errors++;
        this.addAlert('error', 'User machine entered error state', {
          error: state.context.error
        });
      }
    });

    // Monitor Product Machine
    productService.subscribe((state) => {
      this.stats.productTransitions++;
      console.log(`📦 Product State: ${state.value} | Context: ${JSON.stringify(state.context, null, 2)}`);
      
      if (state.matches('error')) {
        this.stats.errors++;
        this.addAlert('error', 'Product machine entered error state', {
          error: state.context.error
        });
      }
    });

    // Periodic health check
    this.healthCheckInterval = setInterval(() => {
      this.performHealthCheck();
    }, 30000); // Every 30 seconds

    console.log('✅ FSM Monitoring started successfully');
  }

  stopMonitoring() {
    if (!this.monitoring) {
      console.log('⚠️ Monitoring is not running');
      return;
    }

    this.monitoring = false;
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
    console.log('🛑 FSM Monitoring stopped');
  }

  performHealthCheck() {
    const authState = authService.getSnapshot();
    const userState = userService.getSnapshot();
    const productState = productService.getSnapshot();

    const runtime = Date.now() - this.stats.startTime.getTime();
    const runtimeMinutes = Math.floor(runtime / 60000);

    console.log(`\n🏥 Health Check (${runtimeMinutes}min runtime):`);
    console.log(`  Auth: ${authState.value} (${this.stats.authTransitions} transitions)`);
    console.log(`  User: ${userState.value} (${this.stats.userTransitions} transitions)`);
    console.log(`  Product: ${productState.value} (${this.stats.productTransitions} transitions)`);
    console.log(`  Errors: ${this.stats.errors}`);

    // Check for stuck states
    if (authState.matches('signingUp') || authState.matches('loggingIn')) {
      this.addAlert('warning', 'Auth machine may be stuck in processing state', {
        state: authState.value,
        duration: runtimeMinutes
      });
    }

    if (userState.matches('loadingUsers')) {
      this.addAlert('warning', 'User machine may be stuck loading', {
        state: userState.value,
        duration: runtimeMinutes
      });
    }

    if (productState.matches('loadingProducts')) {
      this.addAlert('warning', 'Product machine may be stuck loading', {
        state: productState.value,
        duration: runtimeMinutes
      });
    }
  }

  getStats() {
    const runtime = this.monitoring ? Date.now() - this.stats.startTime.getTime() : 0;
    const runtimeMinutes = Math.floor(runtime / 60000);

    return {
      monitoring: this.monitoring,
      runtime: runtimeMinutes,
      stats: this.stats,
      alerts: this.alerts,
      currentStates: {
        auth: authService.getSnapshot().value,
        user: userService.getSnapshot().value,
        product: productService.getSnapshot().value
      }
    };
  }

  generateReport() {
    const stats = this.getStats();
    
    console.log('\n📊 FSM Monitoring Report');
    console.log('='.repeat(40));
    console.log(`Monitoring Active: ${stats.monitoring ? 'Yes' : 'No'}`);
    console.log(`Runtime: ${stats.runtime} minutes`);
    console.log(`Auth Transitions: ${stats.stats.authTransitions}`);
    console.log(`User Transitions: ${stats.stats.userTransitions}`);
    console.log(`Product Transitions: ${stats.stats.productTransitions}`);
    console.log(`Errors: ${stats.stats.errors}`);
    console.log(`Alerts: ${stats.alerts.length}`);
    
    console.log('\nCurrent States:');
    console.log(`  Auth: ${stats.currentStates.auth}`);
    console.log(`  User: ${stats.currentStates.user}`);
    console.log(`  Product: ${stats.currentStates.product}`);

    if (stats.alerts.length > 0) {
      console.log('\nRecent Alerts:');
      stats.alerts.slice(-5).forEach(alert => {
        console.log(`  [${alert.severity.toUpperCase()}] ${alert.message}`);
      });
    }

    return stats;
  }
}

// Command line interface
function main() {
  const args = process.argv.slice(2);
  const monitor = new FSMMonitor();

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
FSM Monitor

Usage:
  node fsm_monitor.js [options]

Options:
  start               Start monitoring
  stop                Stop monitoring
  stats               Show current stats
  report              Generate monitoring report
  --help, -h          Show this help message

Examples:
  node fsm_monitor.js start     # Start monitoring
  node fsm_monitor.js stats     # Show current stats
  node fsm_monitor.js report    # Generate report
    `);
    return;
  }

  const command = args[0];

  switch (command) {
    case 'start':
      monitor.startMonitoring();
      // Keep the process running
      process.on('SIGINT', () => {
        console.log('\n🛑 Received SIGINT, stopping monitoring...');
        monitor.stopMonitoring();
        process.exit(0);
      });
      break;
      
    case 'stop':
      monitor.stopMonitoring();
      break;
      
    case 'stats':
      monitor.generateReport();
      break;
      
    case 'report':
      monitor.generateReport();
      break;
      
    default:
      console.log('❌ Unknown command. Use --help for usage information.');
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main();
}

module.exports = FSMMonitor; 