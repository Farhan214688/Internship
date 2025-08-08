import { createRouter, createWebHistory, viewDepthKey } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import Signup from '@/views/Signup.vue'
import Home from '@/views/Home.vue'
import Cart from '@/views/Cart.vue'
import Admin from '@/views/Admin.vue' // Add this import

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Signup',
      component: Signup,
    },
    {
      path: '/home',
      name: 'Home',
      component: Home,
    },
    {
      path: '/signup',
      name: 'SignupAlias',
      component: Signup,
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/Login.vue'),
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/Cart',
      name:'Cart',
      component: Cart
    },
    // Add this route for Admin
    {
      path: '/Admin',
      name: 'Admin',
      component: Admin,
      // Optional: Add route guard to protect admin access
      beforeEnter: (to, from, next) => {
        const userRole = localStorage.getItem('userRole')
        if (userRole === 'admin') {
          next()
        } else {
          // Redirect to login if not admin
          next('/login')
        }
      }
    }
  ],
})

export default router