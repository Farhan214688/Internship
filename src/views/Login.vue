<template>
  <div class="login-bg">
    <div class="title-container">
      <!-- Login Card -->
      <div class="login-card">
        <h2 class="login-title">Login</h2>
        
        <!-- Error Message -->
        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
        
        <!-- Success Message -->
        <div v-if="successMessage" class="success-message">
          {{ successMessage }}
        </div>

        <form @submit.prevent="onLogin" class="login-form">
          <input 
            v-model="email" 
            class="login-input" 
            type="email" 
            placeholder="Email" 
            required
          />
          <div class="password-input-wrapper">
            <input
              v-model="password"
              class="login-input"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Password"
              required
            />
            <button type="button" class="eye-btn" @click="showPassword = !showPassword">
              <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24">
                <path stroke="#7c4dff" stroke-width="2" d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z"/>
                <circle cx="12" cy="12" r="3" stroke="#7c4dff" stroke-width="2" />
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24">
                <path stroke="#7c4dff" stroke-width="2" d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z"/>
                <circle cx="12" cy="12" r="3" stroke="#7c4dff" stroke-width="2" />
                <line x1="3" y1="21" x2="21" y2="3" stroke="#7c4dff" stroke-width="2" />
              </svg>
            </button>
          </div>
          <button type="submit" class="login-btn" :disabled="isLoading">
            {{ isLoading ? 'Logging in...' : 'Login' }}
          </button>
        </form>
        
        <!-- Admin Login Info -->
        <div class="admin-info">
          
        </div>

        <div class="login-footer">
          <span>
            Don't have an account?
            <router-link to="/Signup" class="signup-link">Signup here</router-link>
          </span>
        </div>
      </div>

      <!-- Title on Right -->
      <div class="table-title">
        <h1>TableTide</h1>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const router = useRouter()

// Admin credentials
const ADMIN_EMAIL = 'Admin@gmail.com'
const ADMIN_PASSWORD = '123'

async function checkUserCredentials(userEmail, userPassword) {
  try {
    const response = await fetch('http://localhost:3001/users')
    if (!response.ok) {
      throw new Error('Failed to fetch users')
    }
    const users = await response.json()
    
    // Find user with matching email and password
    const user = users.find(u => u.email === userEmail && u.password === userPassword)
    return user
  } catch (error) {
    console.error('Error checking user credentials:', error)
    return null
  }
}

async function onLogin() {
  // Clear previous messages
  errorMessage.value = ''
  successMessage.value = ''
  isLoading.value = true

  try {
    // Check if admin credentials
    if (email.value === ADMIN_EMAIL && password.value === ADMIN_PASSWORD) {
      successMessage.value = 'Admin login successful! Redirecting to admin dashboard...'
      
      // Store admin session
      localStorage.setItem('userRole', 'admin')
      localStorage.setItem('userEmail', email.value)
      
      setTimeout(() => {
        router.push('/Admin')
      }, 1500)
      return
    }

    // Check regular user credentials
    const user = await checkUserCredentials(email.value, password.value)
    
    if (user) {
      successMessage.value = `Welcome back, ${user.username}! Redirecting to home...`
      
      // Store user session
      localStorage.setItem('userRole', 'user')
      localStorage.setItem('userEmail', user.email)
      localStorage.setItem('username', user.username)
      localStorage.setItem('userId', user.id)
      
      setTimeout(() => {
        router.push('/home')
      }, 1500)
    } else {
      errorMessage.value = 'Invalid email or password. Please try again.'
    }
  } catch (error) {
    console.error('Login error:', error)
    errorMessage.value = 'Login failed. Please check your connection and try again.'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.login-bg {
  width: 100vw;
  height: 100vh;
  background-image: url('/Background.jpg');
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
  position: fixed;
  top: 0;
  left: 0;
}

.title-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 40px;
}

.login-card {
  background: #23204a;
  border-radius: 24px 24px 32px 32px;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
  padding: 32px 28px 0 28px;
  width: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.login-title {
  color: #fff;
  font-size: 2rem;
  margin-bottom: 24px;
  font-weight: 700;
  text-align: center;
}

/* Message Styles */
.error-message {
  background: rgba(244, 67, 54, 0.1);
  color: #f44336;
  border: 1px solid rgba(244, 67, 54, 0.3);
  padding: 10px 12px;
  border-radius: 6px;
  margin-bottom: 16px;
  width: 100%;
  text-align: center;
  font-size: 0.9rem;
  box-sizing: border-box;
}

.success-message {
  background: rgba(76, 175, 80, 0.1);
  color: #4caf50;
  border: 1px solid rgba(76, 175, 80, 0.3);
  padding: 10px 12px;
  border-radius: 6px;
  margin-bottom: 16px;
  width: 100%;
  text-align: center;
  font-size: 0.9rem;
  box-sizing: border-box;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
}

.login-input {
  padding: 10px 36px 10px 12px;
  border-radius: 6px;
  border: none;
  outline: none;
  font-size: 1rem;
  background: #fff;
  width: 100%;
  box-sizing: border-box;
  transition: box-shadow 0.2s;
}

.login-input:focus {
  box-shadow: 0 0 0 2px rgba(124, 77, 255, 0.3);
}

.login-btn {
  padding: 10px;
  background: #7c4dff;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 8px;
  transition: all 0.2s;
}

.login-btn:hover:not(:disabled) {
  background: #5e35b1;
  transform: translateY(-1px);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}


.admin-info small {
  color: #fff;
  opacity: 0.9;
  line-height: 1.4;
  text-align: center;
  display: block;
}

.login-footer {
  width: 100%;
  display: flex;
  justify-content: center;
  background: #fff;
  border-bottom-left-radius: 32px;
  border-bottom-right-radius: 32px;
  padding: 14px 0 10px 0;
  margin-top: 28px;
}

.signup-link {
  color: #7c4dff;
  text-decoration: none;
  font-weight: 500;
  font-size: 1rem;
  transition: color 0.2s;
}

.signup-link:hover {
  color: #5e35b1;
}

.password-input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.eye-btn {
  background: none;
  border: none;
  position: absolute;
  right: 10px;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  height: 100%;
  z-index: 2;
  transition: opacity 0.2s;
}

.eye-btn:hover {
  opacity: 0.7;
}

.table-title {
  color: #7c4dff;
  font-size: 2.5rem;
  font-weight: bold;
  animation: fadeIn 1.5s ease-in-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .title-container {
    flex-direction: column;
    gap: 20px;
  }
  
  .login-card {
    width: 300px;
    margin: 0 10px;
  }
  
  .table-title {
    font-size: 2rem;
  }
}
</style>