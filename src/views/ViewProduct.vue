<template>
  <div class="view-product-bg">
    <div class="table-container">
      <h2 class="product-title">Manage Products</h2>
      <div v-if="loading" class="loader" aria-live="polite" aria-busy="true">Loading products...</div>
      <div v-else-if="error" class="error-message" role="alert">{{ error }}</div>
      <table v-else class="product-table" aria-label="Product List">
        <thead>
          <tr>
            <th>Product Image</th>
            <th>Product Name</th>
            <th>Product Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in products" :key="product.id">
            <td>
              <img :src="getImageUrl(product.image)" :alt="product.name" class="table-product-image" loading="lazy" />
            </td>
            <td class="table-product-name">{{ product.name }}</td>
            <td class="table-product-price">{{ formatPrice(product.price) }}</td>
            <td>
              <button class="edit-btn" @click="openEditModal(product)">Edit</button>
              <button class="delete-btn" @click="openDeleteModal(product)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Edit Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click.self="closeEditModal">
      <div class="modal">
        <h2>Edit Product</h2>
        <form @submit.prevent="saveEdit">
          <label>
            Name
            <input v-model="editForm.name" required />
          </label>
          <label>
            Price
            <input v-model.number="editForm.price" type="number" min="0" required />
          </label>
          <label>
            Image Filename
            <input v-model="editForm.image" required />
          </label>
          <div class="modal-actions">
            <button type="submit" class="save-btn">Save</button>
            <button type="button" class="cancel-btn" @click="closeEditModal">Cancel</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal-overlay" @click.self="closeDeleteModal">
      <div class="modal">
        <h2>Delete Product</h2>
        <p>Are you sure you want to delete <b>{{ deleteTarget?.name }}</b>?</p>
        <div class="modal-actions">
          <button class="delete-btn" @click="confirmDelete">Yes, Delete</button>
          <button class="cancel-btn" @click="closeDeleteModal">Cancel</button>
        </div>
      </div>
    </div>

    <!-- Feedback Toast -->
    <div v-if="toast.message" :class="['toast', toast.type]">
      {{ toast.message }}
    </div>

    <!-- Loading Spinner -->
    <div v-if="actionLoading" class="loading-overlay">
      <div class="spinner"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const products = ref([])
const loading = ref(true)
const error = ref('')
const showEditModal = ref(false)
const showDeleteModal = ref(false)
const editForm = ref({ id: '', name: '', price: 0, image: '' })
const editTarget = ref(null)
const deleteTarget = ref(null)
const actionLoading = ref(false)
const toast = ref({ message: '', type: '' })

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
function openEditModal(product) {
  editForm.value = { ...product }
  editTarget.value = product
  showEditModal.value = true
}
function closeEditModal() {
  showEditModal.value = false
}
async function saveEdit() {
  actionLoading.value = true
  try {
    const res = await fetch(`http://localhost:3001/products/${editForm.value.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm.value)
    })
    if (!res.ok) throw new Error('Failed to update product')
    // Update local list
    const idx = products.value.findIndex(p => p.id === editForm.value.id)
    if (idx !== -1) products.value[idx] = { ...editForm.value }
    showEditModal.value = false
    showToast('Product updated successfully!', 'success')
  } catch (e) {
    showToast('Failed to update product', 'error')
  } finally {
    actionLoading.value = false
  }
}
function openDeleteModal(product) {
  deleteTarget.value = product
  showDeleteModal.value = true
}
function closeDeleteModal() {
  showDeleteModal.value = false
}
async function confirmDelete() {
  actionLoading.value = true
  try {
    const res = await fetch(`http://localhost:3001/products/${deleteTarget.value.id}`, {
      method: 'DELETE'
    })
    if (!res.ok) throw new Error('Failed to delete product')
    products.value = products.value.filter(p => p.id !== deleteTarget.value.id)
    showDeleteModal.value = false
    showToast('Product deleted!', 'success')
  } catch (e) {
    showToast('Failed to delete product', 'error')
  } finally {
    actionLoading.value = false
  }
}
function showToast(message, type) {
  toast.value = { message, type }
  setTimeout(() => {
    toast.value = { message: '', type: '' }
  }, 2000)
}
onMounted(async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('http://localhost:3001/products')
    if (!res.ok) throw new Error('Failed to fetch products')
    products.value = await res.json()
  } catch (err) {
    error.value = 'Could not load products. Please try again later.'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
.view-product-bg {
  min-height: 100vh;
  
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}
.table-container {
  width: 95vw;
  max-width: 900px;
  overflow-x: auto;
  margin-bottom: 2rem;
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px 0 rgba(124,77,255,0.08);
  padding: 2.2rem 1.5rem 2.2rem 1.5rem;
  margin-top: 2.5rem;
}
.product-title {
  font-size: 1.4rem;
  color: #7c4dff;
  margin-bottom: 1.1rem;
  font-weight: 700;
  text-align: center;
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
.edit-btn, .delete-btn {
  padding: 0.4rem 1.1rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
  margin-right: 0.5rem;
}
.edit-btn {
  background: #4f8cff;
  color: #fff;
}
.edit-btn:hover {
  background: #2563eb;
}
.delete-btn {
  background: #ff4f4f;
  color: #fff;
}
.delete-btn:hover {
  background: #d90429;
}
/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}
.modal {
  background: #fff;
  border-radius: 16px;
  padding: 2rem 2.5rem;
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.2);
  min-width: 300px;
  max-width: 90vw;
  animation: fadeIn 0.3s;
}
.modal h2 {
  margin-bottom: 1.2rem;
  font-size: 1.3rem;
  font-weight: 700;
  color: #222;
}
.modal label {
  display: block;
  margin-bottom: 1rem;
  font-weight: 500;
  color: #444;
}
.modal input {
  width: 100%;
  padding: 0.5rem;
  border-radius: 6px;
  border: 1px solid #ddd;
  margin-top: 0.3rem;
  font-size: 1rem;
}
.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}
.save-btn {
  background: #4f8cff;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.5rem 1.2rem;
  font-weight: 600;
  cursor: pointer;
}
.save-btn:hover {
  background: #2563eb;
}
.cancel-btn {
  background: #eee;
  color: #333;
  border: none;
  border-radius: 8px;
  padding: 0.5rem 1.2rem;
  font-weight: 600;
  cursor: pointer;
}
.cancel-btn:hover {
  background: #ddd;
}
/* Toast Styles */
.toast {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  padding: 1rem 2rem;
  border-radius: 8px;
  color: #fff;
  font-weight: 600;
  z-index: 100;
  box-shadow: 0 4px 16px rgba(0,0,0,0.08);
  animation: fadeIn 0.3s;
}
.toast.success {
  background: #4f8cff;
}
.toast.error {
  background: #ff4f4f;
}
/* Loading Spinner */
.loading-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(255,255,255,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.spinner {
  border: 6px solid #f3f3f3;
  border-top: 6px solid #4f8cff;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  animation: spin 1s linear infinite;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (max-width: 600px) {
  .table-container {
    padding: 0.5rem 0.1rem 0.5rem 0.1rem;
  }
  .product-table th, .product-table td {
    padding: 0.7rem 0.4rem;
    font-size: 0.98rem;
  }
  .modal {
    padding: 1rem 0.5rem;
  }
}
</style>
