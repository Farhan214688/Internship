<template>
  <div class="signup-bg">
    <div class="title-container">
      <!-- Signup Form Card -->
      <div class="signup-card">
        <h2 class="signup-title">Sign up</h2>
        <form @submit.prevent="onSignup" class="signup-form">
          <input v-model="username" class="signup-input" type="text" placeholder="User name" />
          <input v-model="email" class="signup-input" type="email" placeholder="Email" />
          <div class="password-input-wrapper">
            <input
              v-model="password"
              class="signup-input"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Password"
            />
            <button type="button" class="eye-btn" @click="showPassword = !showPassword">
              <svg
                v-if="showPassword"
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path stroke="#7c4dff" stroke-width="2" d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" />
                <circle cx="12" cy="12" r="3" stroke="#7c4dff" stroke-width="2" />
              </svg>
              <svg
                v-else
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path stroke="#7c4dff" stroke-width="2" d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" />
                <circle cx="12" cy="12" r="3" stroke="#7c4dff" stroke-width="2" />
                <line x1="3" y1="21" x2="21" y2="3" stroke="#7c4dff" stroke-width="2" />
              </svg>
            </button>
          </div>

          <div class="password-input-wrapper">
            <input
              v-model="confirmPassword"
              class="signup-input"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="Confirm Password"
            />
            <button type="button" class="eye-btn" @click="showConfirmPassword = !showConfirmPassword">
              <svg
                v-if="showConfirmPassword"
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path stroke="#7c4dff" stroke-width="2" d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" />
                <circle cx="12" cy="12" r="3" stroke="#7c4dff" stroke-width="2" />
              </svg>
              <svg
                v-else
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path stroke="#7c4dff" stroke-width="2" d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z" />
                <circle cx="12" cy="12" r="3" stroke="#7c4dff" stroke-width="2" />
                <line x1="3" y1="21" x2="21" y2="3" stroke="#7c4dff" stroke-width="2" />
              </svg>
            </button>
          </div>

          <button type="submit" class="signup-btn">Sign up</button>
        </form>
        <div class="signup-footer">
          <span>Already have an account?
            <router-link to="/Login" class="login-link">Login here</router-link>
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

const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const router = useRouter()

async function onSignup() {
  if (password.value !== confirmPassword.value) {
    alert('Passwords do not match!')
    return
  }

  const newUser = {
    username: username.value,
    email: email.value,
    password: password.value,
  }

  try {
    const response = await fetch('http://localhost:3001/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newUser),
    })

    if (response.ok) {
      alert('Signed up successfully!')
      router.push('/home')
    } else {
      alert('Failed to sign up')
    }
  } catch (error) {
    console.error('Error during signup:', error)
    alert('Error connecting to server')
  }
}
</script>

<style scoped>
.signup-bg {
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

.signup-card {
  background: #23204a;
  border-radius: 24px 24px 32px 32px;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
  padding: 32px 28px 0 28px;
  width: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.signup-title {
  color: #fff;
  font-size: 2rem;
  margin-bottom: 24px;
  font-weight: 700;
  text-align: center;
}

.signup-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
}

.signup-input {
  padding: 10px 36px 10px 12px;
  border-radius: 6px;
  border: none;
  outline: none;
  font-size: 1rem;
  background: #fff;
  width: 100%;
  box-sizing: border-box;
}

.signup-btn {
  padding: 10px;
  background: #7c4dff;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 8px;
  transition: background 0.2s;
}
.signup-btn:hover {
  background: #5e35b1;
}

.signup-footer {
  width: 100%;
  display: flex;
  justify-content: center;
  background: #fff;
  border-bottom-left-radius: 32px;
  border-bottom-right-radius: 32px;
  padding: 14px 0 10px 0;
  margin-top: 28px;
}

.login-link {
  color: #7c4dff;
  text-decoration: none;
  font-weight: 500;
  font-size: 1rem;
}
.login-link:hover {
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
}
</style>
