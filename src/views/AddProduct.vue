<template>
  <div class="add-product-container">
    <div class="add-product-card">
      <div v-if="toastMessage" :class="['toast', toastType]">{{ toastMessage }}</div>
      <h2>Add a New Product</h2>
      <p class="subtitle">Easily add your products to the store</p>
      <form @submit.prevent="handleSubmit" class="product-form">
        <div class="input-group">
          <span class="input-icon">🏷️</span>
          <input type="text" v-model="productName" placeholder="Product name" required />
        </div>
        <div class="input-group">
          <span class="input-icon">💲</span>
          <input type="number" v-model="productPrice" placeholder="Product price" required />
        </div>
        <div class="input-group file-group">
          <span class="input-icon">🖼️</span>
          <input type="file" @change="handleFileChange" accept="image/*" />
        </div>
        <div v-if="imagePreview" class="image-preview">
          <img :src="imagePreview" alt="Image Preview" />
        </div>
        <button type="submit" :disabled="loading">
          <span v-if="loading" class="spinner"></span>
          <span v-else>Add The Product</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const productName = ref('')
const productPrice = ref('')
const productImage = ref(null)
const imagePreview = ref(null)
const toastMessage = ref('')
const toastType = ref('')
const loading = ref(false)
let toastTimeout = null

function handleFileChange(event) {
  const file = event.target.files[0]
  productImage.value = file
  if (file) {
    const reader = new FileReader()
    reader.onload = e => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  } else {
    imagePreview.value = null
  }
}

function showToast(message, type = 'success') {
  toastMessage.value = message
  toastType.value = type
  if (toastTimeout) clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => {
    toastMessage.value = ''
  }, 2500)
}

async function handleSubmit() {
  if (!productName.value || !productPrice.value || !productImage.value) {
    showToast('Please fill in all fields.', 'error')
    return
  }
  loading.value = true
  const productData = {
    name: productName.value,
    price: productPrice.value,
    image: productImage.value.name // just the filename
  }
  try {
    const response = await fetch('http://localhost:3001/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(productData)
    })
    if (response.ok) {
      showToast('Product added successfully!', 'success')
      productName.value = ''
      productPrice.value = ''
      productImage.value = null
      imagePreview.value = null
    } else {
      showToast('Failed to add product.', 'error')
    }
  } catch (error) {
    showToast('Error: ' + error.message, 'error')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap');

.add-product-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  font-family: 'Inter', sans-serif;
}

.add-product-card {
  background: #fff;
  padding: 32px 28px 28px 28px;
  border-radius: 18px;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 8px 32px rgba(60, 60, 120, 0.18);
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.add-product-card h2 {
  text-align: center;
  margin-bottom: 6px;
  color: #7c4dff;
  font-weight: 600;
  font-size: 2rem;
}

.subtitle {
  color: #888;
  font-size: 1rem;
  margin-bottom: 18px;
  text-align: center;
}

.product-form {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-group {
  position: relative;
  display: flex;
  align-items: center;
  background: #f8f9fa;
  border-radius: 12px;
  padding: 0 16px;
  border: 2px solid transparent;
  transition: border-color 0.2s;
}

.input-group:focus-within {
  border-color: #7c4dff;
}

.input-icon {
  font-size: 1.2rem;
  margin-right: 12px;
  color: #7c4dff;
}

.input-group input {
  flex: 1;
  border: none;
  background: transparent;
  padding: 16px 0;
  font-size: 1rem;
  color: #333;
  outline: none;
}

.input-group input::placeholder {
  color: #999;
}

.file-group {
  cursor: pointer;
}

.file-group input[type="file"] {
  cursor: pointer;
  padding: 16px 0;
}

.image-preview {
  margin-top: 10px;
  text-align: center;
}

.image-preview img {
  max-width: 200px;
  max-height: 200px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

button[type="submit"] {
  background: linear-gradient(135deg, #7c4dff 0%, #651fff 100%);
  color: white;
  border: none;
  padding: 16px 32px;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 10px;
}

button[type="submit"]:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(124, 77, 255, 0.3);
}

button[type="submit"]:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid transparent;
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.toast {
  position: absolute;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 600;
  z-index: 1000;
  animation: slideDown 0.3s ease-out;
}

.toast.success {
  background: #4caf50;
  color: white;
}

.toast.error {
  background: #f44336;
  color: white;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

@media (max-width: 768px) {
  .add-product-container {
    padding: 1rem;
  }
  
  .add-product-card {
    padding: 24px 20px 20px 20px;
  }
  
  .add-product-card h2 {
    font-size: 1.5rem;
  }
  
  .product-form {
    gap: 16px;
  }
  
  .input-group {
    padding: 0 12px;
  }
  
  .input-group input {
    padding: 14px 0;
    font-size: 0.95rem;
  }
  
  button[type="submit"] {
    padding: 14px 24px;
    font-size: 1rem;
  }
}
</style>

