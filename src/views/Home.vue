<template>
  <nav class="navbar">
    <div class="nav-content">
      <span class="brand">Table Tide</span>
      <div class="spacer"></div>
      <div class="nav-buttons">
        <button class="nav-button cart-btn" :class="{ active: isActive('/Cart') }" @click="goToCart" aria-label="Cart">
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24"><path fill="#7c4dff" d="M7 20a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7.16 16h9.68c.8 0 1.51-.48 1.8-1.21l3.24-7.56A1 1 0 0 0 21 6H6.21l-.94-2.36A1 1 0 0 0 4.34 2H1a1 1 0 1 0 0 2h2.34l3.6 9.03-1.35 2.44C4.52 16.37 5.48 18 7.16 18zM6.16 14l1.1-2h8.45l-2.24 5H7.16c-.55 0-.99-.45-.99-1s.44-1 .99-1z"/></svg>
          <span v-if="cartItemCount > 0" class="cart-counter" :aria-label="`${cartItemCount} items in cart`">{{ cartItemCount }}</span>
        </button>
      </div>
    </div>
  </nav>
  <main class="main-content">
    <section class="welcome-section">
      <h2>Welcome to <span>Table Tide</span>!</h2>
      <p>Manage your products and cart with ease.</p>
    </section>
    <section class="product-section">
      <h3 class="product-title">Products</h3>
      <div v-if="loading" class="loader" aria-live="polite" aria-busy="true">Loading products...</div>
      <div v-else-if="error" class="error-message" role="alert">{{ error }}</div>
      <div v-else class="table-container">
        <table class="product-table" aria-label="Product List">
          <thead>
            <tr>
              <th>Product Image</th>
              <th>Product Name</th>
              <th>Product Price</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in products" :key="product.id" tabindex="0">
              <td>
                <img :src="getImageUrl(product.image)" :alt="product.name" class="table-product-image" loading="lazy" />
              </td>
              <td class="table-product-name">{{ product.name }}</td>
              <td class="table-product-price">{{ formatPrice(product.price) }}</td>
              <td>
                <button class="add-cart-btn-table" @click="addToCart(product)" aria-label="Add {{ product.name }} to cart">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24"><path fill="#fff" d="M7 20a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7.16 16h9.68c.8 0 1.51-.48 1.8-1.21l3.24-7.56A1 1 0 0 0 21 6H6.21l-.94-2.36A1 1 0 0 0 4.34 2H1a1 1 0 1 0 0 2h2.34l3.6 9.03-1.35 2.44C4.52 16.37 5.48 18 7.16 18zM6.16 14l1.1-2h8.45l-2.24 5H7.16c-.55 0-.99-.45-.99-1s.44-1 .99-1z"/></svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import { computed, onMounted } from 'vue'
import { useStore } from 'vuex'

const router = useRouter()
const route = useRoute()
const store = useStore()

function goToCart() {
  router.push('/Cart')
}
function isActive(path) {
  return route.path === path
}

const products = computed(() => store.getters.allProducts)
const loading = computed(() => store.state.products.length === 0)
const error = computed(() => null) // You can enhance error handling if needed

function getImageUrl(imageName) {
  try {
    return new URL(`../assets/${imageName}`, import.meta.url).href
  } catch {
    return `/${imageName}`
  }
}
function formatPrice(price) {
  if (typeof price === 'number') {
    return price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
  }
  const num = Number(price)
  if (!isNaN(num)) {
    return num.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
  }
  return price
}
function addToCart(product) {
  store.dispatch('addProductToCart', product)
  alert(`Added ${product.name} to cart!`)
}

const cartItemCount = computed(() => store.getters.cartItemCount)

onMounted(() => {
  store.dispatch('fetchProducts')
})
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body, html {
  font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #f7f7fa;
}
.navbar {
  background: #fff;
  width: 100vw;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1100;
  padding: 0.5em 0;
  color: #7c4dff;
  box-shadow: 0 2px 8px rgba(124,77,255,0.07);
  border-bottom: 1px solid #ececec;
}
.nav-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2vw;
  width: 100vw;
  box-sizing: border-box;
}
.brand {
  font-size: 1.5rem;
  font-weight: bold;
  color: #7c4dff;
  letter-spacing: 1px;
}
.spacer {
  flex: 1;
}
.nav-buttons {
  display: flex;
  gap: 0.7rem;
}
.nav-button {
  font-size: 1rem;
  padding: 0.45rem 1.1rem;
  background: #f7f7fa;
  color: #7c4dff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.2s, color 0.2s;
  outline: none;
  position: relative;
}
.nav-button.active, .nav-button:focus {
  background: #e6ddff;
  color: #5e35b1;
}
.cart-btn {
  display: flex;
  align-items: center;
  padding: 0.45rem 0.7rem;
}
.cart-counter {
  position: absolute;
  top: -8px;
  right: -8px;
  background-color: #7c4dff;
  color: #fff;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: bold;
  border: 2px solid #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  z-index: 1;
}
.main-content {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 4.2rem;
  
}
.welcome-section {
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px 0 rgba(124,77,255,0.06);
  padding: 1.2rem 2rem 1rem 2rem;
  max-width: 420px;
  text-align: center;
  color: #2c3e50;
  margin-bottom: 2.2rem;
  margin-top: 1.2rem;
}
.welcome-section h2 {
  margin-bottom: 0.5rem;
  color: #7c4dff;
  font-size: 1.7rem;
  font-weight: 700;
}
.welcome-section h2 span {
  color: #5e35b1;
}
.welcome-section p {
  font-size: 1.08rem;
  color: #444;
}
.product-section {
  width: 100vw;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.product-title {
  font-size: 1.4rem;
  color: #7c4dff;
  margin-bottom: 1.1rem;
  font-weight: 700;
}
.table-container {
  width: 95vw;
  max-width: 900px;
  overflow-x: auto;
  margin-bottom: 2rem;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px 0 rgba(124,77,255,0.08);
  padding: 1.2rem 0.5rem 1.2rem 0.5rem;
}
.product-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 1.05rem;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
}
.product-table thead tr {
  background: linear-gradient(90deg, #7c4dff 60%, #5e35b1 100%);
  color: #fff;
}
.product-table th, .product-table td {
  padding: 0.9rem 1rem;
  text-align: left;
}
.product-table th:first-child, .product-table td:first-child {
  border-top-left-radius: 12px;
}
.product-table th:last-child, .product-table td:last-child {
  border-top-right-radius: 12px;
}
.product-table tbody tr {
  transition: background 0.2s;
}
.product-table tbody tr:nth-child(even) {
  background: #f7f7fa;
}
.product-table tbody tr:hover {
  background: #ede7f6;
}
.table-product-image {
  width: 54px;
  height: 54px;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(124,77,255,0.07);
  background: #f3f3f3;
}
.table-product-name {
  font-weight: 600;
  color: #2c3e50;
}
.table-product-price {
  color: #7c4dff;
  font-weight: 700;
}
.add-cart-btn-table {
  background: linear-gradient(90deg, #7c4dff 60%, #5e35b1 100%);
  color: #fff;
  border: none;
  border-radius: 4px;
  padding: 0.35rem 0.8rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, box-shadow 0.2s;
  box-shadow: 0 1px 4px rgba(124,77,255,0.07);
  outline: none;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}
.add-cart-btn-table:hover, .add-cart-btn-table:focus {
  background: linear-gradient(90deg, #5e35b1 60%, #7c4dff 100%);
  box-shadow: 0 2px 8px rgba(124,77,255,0.13);
}
.loader {
  color: #7c4dff;
  font-size: 1.1rem;
  margin: 2rem 0;
  text-align: center;
}
.error-message {
  color: #d32f2f;
  background: #fff0f0;
  border-radius: 8px;
  padding: 1rem 2rem;
  margin: 2rem 0;
  font-size: 1.1rem;
  text-align: center;
}
@media (max-width: 600px) {
  .main-content {
    padding-top: 6.5rem;
  }
  .welcome-section {
    padding: 1.2rem 0.7rem;
    max-width: 95vw;
  }
  .nav-content {
    flex-direction: column;
    gap: 0.5rem;
  }
  .table-container {
    padding: 0.5rem 0.1rem 0.5rem 0.1rem;
  }
  .product-table th, .product-table td {
    padding: 0.7rem 0.4rem;
    font-size: 0.98rem;
  }
}
</style>

