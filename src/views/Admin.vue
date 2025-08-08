<template>
  <div class="admin-bg">
    <div class="admin-layout">
      <!-- Sidebar Navigation -->
      <aside class="sidebar">
        <div class="sidebar-brand">Admin</div>
        <nav class="sidebar-nav">
          <button :class="{active: section === 'dashboard'}" @click="section = 'dashboard'">
            <span>🏠</span> Dashboard
          </button>
          <button :class="{active: section === 'orders'}" @click="section = 'orders'">
            <span>📦</span> Orders
          </button>
          <button :class="{active: section === 'products'}" @click="section = 'products'">
            <span>🛒</span> Products
          </button>
          <button :class="{active: section === 'users'}" @click="section = 'users'">
            <span>👤</span> Users
          </button>
        </nav>
        <div class="sidebar-footer">
          <button class="logout-btn" @click="logout">
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="admin-main">
        <!-- Dashboard Section -->
        <section v-if="section === 'dashboard'" class="dashboard-section">
          <h1>Dashboard Overview</h1>
          <div class="dashboard-stats">
            <div class="stat-card">
              <h3>{{ orders.length }}</h3>
              <p>Total Orders</p>
            </div>
            <div class="stat-card">
              <h3>{{ pendingOrders }}</h3>
              <p>Pending Orders</p>
            </div>
            <div class="stat-card">
              <h3>{{ formatPrice(totalRevenue) }}</h3>
              <p>Total Revenue</p>
            </div>
          </div>
        </section>

        <!-- Orders Section -->
        <section v-if="section === 'orders'">
          <!-- Orders Management Section (existing code) -->
          <div class="header-stats">
            <div class="stat-card">
              <h3>{{ orders.length }}</h3>
              <p>Total Orders</p>
            </div>
            <div class="stat-card">
              <h3>{{ pendingOrders }}</h3>
              <p>Pending Orders</p>
            </div>
            <div class="stat-card">
              <h3>{{ formatPrice(totalRevenue) }}</h3>
              <p>Total Revenue</p>
            </div>
          </div>
          <button @click="refreshOrders" class="refresh-btn" :disabled="isLoading">
            {{ isLoading ? 'Loading...' : 'Refresh Orders' }}
          </button>
          <div class="filters-section">
            <div class="filter-group">
              <label for="statusFilter">Filter by Status:</label>
              <select id="statusFilter" v-model="statusFilter">
                <option value="">All Orders</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div class="filter-group">
              <label for="dateFilter">Filter by Date:</label>
              <input type="date" id="dateFilter" v-model="dateFilter">
            </div>
            <div class="filter-group">
              <label for="searchFilter">Search Orders:</label>
              <input 
                type="text" 
                id="searchFilter" 
                v-model="searchFilter" 
                placeholder="Search by order number, email, or name..."
              >
            </div>
          </div>
          <div class="orders-section">
            <div v-if="isLoading" class="loading">Loading orders...</div>
            <div v-else-if="filteredOrders.length === 0" class="no-orders">
              {{ orders.length === 0 ? 'No orders found.' : 'No orders match your filters.' }}
            </div>
            <div v-else class="orders-table-container">
              <table class="orders-table">
                <thead>
                  <tr>
                    <th @click="sortBy('orderNumber')">
                      Order # 
                      <span class="sort-icon" v-if="sortField === 'orderNumber'">
                        {{ sortDirection === 'asc' ? '↑' : '↓' }}
                      </span>
                    </th>
                    <th @click="sortBy('orderDate')">
                      Date 
                      <span class="sort-icon" v-if="sortField === 'orderDate'">
                        {{ sortDirection === 'asc' ? '↑' : '↓' }}
                      </span>
                    </th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th @click="sortBy('total')">
                      Total 
                      <span class="sort-icon" v-if="sortField === 'total'">
                        {{ sortDirection === 'asc' ? '↑' : '↓' }}
                      </span>
                    </th>
                    <th>Status</th>
                    <th>Shipping</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="order in paginatedOrders" :key="order.id" class="order-row">
                    <td class="order-number">{{ order.orderNumber }}</td>
                    <td>{{ formatDate(order.orderDate) }}</td>
                    <td>
                      <div class="customer-info">
                        <div class="customer-name">
                          {{ order.customerInfo.firstName }} {{ order.customerInfo.lastName }}
                        </div>
                        <div class="customer-email">{{ order.customerInfo.email }}</div>
                      </div>
                    </td>
                    <td>
                      <div class="items-summary">
                        <div v-for="item in order.items" :key="item.id" class="item-line">
                          {{ item.name }} ({{ item.quantity }}x)
                        </div>
                      </div>
                    </td>
                    <td class="order-total">{{ formatPrice(order.total) }}</td>
                    <td>
                      <select 
                        v-model="order.status" 
                        @change="updateOrderStatus(order.id, order.status)"
                        class="status-select"
                        :class="'status-' + order.status"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <select 
                        v-model="order.shippingStatus" 
                        @change="updateShippingStatus(order.id, order.shippingStatus)"
                        class="shipping-select"
                      >
                        <option value="processing">Processing</option>
                        <option value="packed">Packed</option>
                        <option value="shipped">Shipped</option>
                        <option value="out-for-delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                      </select>
                    </td>
                    <td>
                      <div class="action-buttons">
                        <button @click="viewOrderDetails(order)" class="view-btn">View</button>
                        <button @click="deleteOrder(order.id)" class="delete-btn">Delete</button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div class="pagination" v-if="filteredOrders.length > itemsPerPage">
                <button 
                  @click="currentPage--" 
                  :disabled="currentPage === 1"
                  class="page-btn"
                >
                  Previous
                </button>
                <span class="page-info">
                  Page {{ currentPage }} of {{ totalPages }} 
                  ({{ filteredOrders.length }} orders)
                </span>
                <button 
                  @click="currentPage++" 
                  :disabled="currentPage === totalPages"
                  class="page-btn"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Products Section -->
        <section v-if="section === 'products'">
          <div class="product-actions">
            <button :class="{active: productTab === 'add'}" @click="productTab = 'add'">Add Product</button>
            <button :class="{active: productTab === 'view'}" @click="productTab = 'view'">View Products</button>
          </div>
          <div v-if="productTab === 'add'">
            <AddProduct />
          </div>
          <div v-else>
            <ViewProduct />
          </div>
        </section>

        <!-- Users Section -->
        <section v-if="section === 'users'" class="users-section">
          <h2>User Management</h2>
          
          <!-- User Stats -->
          <div class="user-stats">
            <div class="stat-card">
              <h3>{{ users.length }}</h3>
              <p>Total Users</p>
            </div>
            <div class="stat-card">
              <h3>{{ activeUsers }}</h3>
              <p>Active Users</p>
            </div>
          </div>

          <!-- Search and Actions -->
          <div class="user-actions">
            <div class="search-box">
              <input 
                type="text" 
                v-model="userSearch" 
                placeholder="Search users by name or email..."
                class="search-input"
              >
            </div>
            <button @click="refreshUsers" class="refresh-btn" :disabled="isLoadingUsers">
              {{ isLoadingUsers ? 'Loading...' : 'Refresh Users' }}
            </button>
          </div>

          <!-- Users Table -->
          <div class="users-table-container">
            <div v-if="isLoadingUsers" class="loading">Loading users...</div>
            <div v-else-if="filteredUsers.length === 0" class="no-users">
              {{ users.length === 0 ? 'No users found.' : 'No users match your search.' }}
            </div>
            <table v-else class="users-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in filteredUsers" :key="user.id" class="user-row">
                  <td>{{ user.id }}</td>
                  <td>{{ user.username }}</td>
                  <td>{{ user.email }}</td>
                  <td>
                    <div class="action-buttons">
                      <button @click="viewUserDetails(user)" class="view-btn">View</button>
                      <button @click="editUser(user)" class="edit-btn">Edit</button>
                      <button @click="deleteUser(user.id)" class="delete-btn">Delete</button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- User Details Modal -->
          <div v-if="selectedUser" class="modal-overlay" @click="closeUserDetails">
            <div class="user-details-modal" @click.stop>
              <div class="modal-header">
                <h2>User Details - {{ selectedUser.username }}</h2>
                <button class="close-btn" @click="closeUserDetails">&times;</button>
              </div>
              <div class="modal-content">
                <div class="details-section">
                  <h3>User Information</h3>
                  <div class="info-grid">
                    <div class="info-item">
                      <strong>User ID:</strong> {{ selectedUser.id }}
                    </div>
                    <div class="info-item">
                      <strong>Username:</strong> {{ selectedUser.username }}
                    </div>
                    <div class="info-item">
                      <strong>Email:</strong> {{ selectedUser.email }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Edit User Modal -->
          <div v-if="editingUser" class="modal-overlay" @click="closeEditUser">
            <div class="edit-user-modal" @click.stop>
              <div class="modal-header">
                <h2>Edit User - {{ editingUser.username }}</h2>
                <button class="close-btn" @click="closeEditUser">&times;</button>
              </div>
              <div class="modal-content">
                <form @submit.prevent="saveUserChanges" class="edit-form">
                  <div class="form-group">
                    <label for="editUsername">Username:</label>
                    <input 
                      type="text" 
                      id="editUsername" 
                      v-model="editForm.username" 
                      required
                    >
                  </div>
                  <div class="form-group">
                    <label for="editEmail">Email:</label>
                    <input 
                      type="email" 
                      id="editEmail" 
                      v-model="editForm.email" 
                      required
                    >
                  </div>
                  <div class="form-group">
                    <label for="editPassword">New Password (leave blank to keep current):</label>
                    <input 
                      type="password" 
                      id="editPassword" 
                      v-model="editForm.password"
                    >
                  </div>
                  <div class="form-actions">
                    <button type="button" @click="closeEditUser" class="cancel-btn">Cancel</button>
                    <button type="submit" class="save-btn">Save Changes</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>

        <!-- Order Details Modal -->
        <div v-if="selectedOrder" class="modal-overlay" @click="closeOrderDetails">
          <div class="order-details-modal" @click.stop>
            <div class="modal-header">
              <h2>Order Details - {{ selectedOrder.orderNumber }}</h2>
              <button class="close-btn" @click="closeOrderDetails">&times;</button>
            </div>
            <div class="modal-content">
              <div class="details-section">
                <h3>Order Information</h3>
                <div class="info-grid">
                  <div class="info-item">
                    <strong>Order ID:</strong> {{ selectedOrder.id }}
                  </div>
                  <div class="info-item">
                    <strong>Order Date:</strong> {{ formatDate(selectedOrder.orderDate) }}
                  </div>
                  <div class="info-item">
                    <strong>Status:</strong> 
                    <span :class="'status-badge status-' + selectedOrder.status">
                      {{ selectedOrder.status.toUpperCase() }}
                    </span>
                  </div>
                  <div class="info-item">
                    <strong>Shipping Status:</strong> {{ selectedOrder.shippingStatus }}
                  </div>
                </div>
              </div>
              <div class="details-section">
                <h3>Customer Information</h3>
                <div class="info-grid">
                  <div class="info-item">
                    <strong>Name:</strong> 
                    {{ selectedOrder.customerInfo.firstName }} {{ selectedOrder.customerInfo.lastName }}
                  </div>
                  <div class="info-item">
                    <strong>Email:</strong> {{ selectedOrder.customerInfo.email }}
                  </div>
                  <div class="info-item">
                    <strong>Phone:</strong> {{ selectedOrder.customerInfo.phone }}
                  </div>
                  <div class="info-item">
                    <strong>Address:</strong> 
                    {{ selectedOrder.customerInfo.address.street }}, 
                    {{ selectedOrder.customerInfo.address.city }}, 
                    {{ selectedOrder.customerInfo.address.zipCode }}
                  </div>
                </div>
              </div>
              <div class="details-section">
                <h3>Order Items</h3>
                <table class="items-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in selectedOrder.items" :key="item.id">
                      <td>{{ item.name }}</td>
                      <td>{{ formatPrice(item.price) }}</td>
                      <td>{{ item.quantity }}</td>
                      <td>{{ formatPrice(item.total) }}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr class="total-row">
                      <td colspan="3"><strong>Order Total:</strong></td>
                      <td><strong>{{ formatPrice(selectedOrder.total) }}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div class="details-section">
                <h3>Payment Information</h3>
                <div class="info-grid">
                  <div class="info-item">
                    <strong>Card Name:</strong> {{ selectedOrder.paymentInfo.cardName }}
                  </div>
                  <div class="info-item">
                    <strong>Card Number:</strong> **** **** **** {{ selectedOrder.paymentInfo.lastFourDigits }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AddProduct from './AddProduct.vue'
import ViewProduct from './ViewProduct.vue'

const router = useRouter()
const section = ref('dashboard')
const productTab = ref('add')
const orders = ref([])
const isLoading = ref(false)
const selectedOrder = ref(null)

// User management variables
const users = ref([])
const isLoadingUsers = ref(false)
const selectedUser = ref(null)
const editingUser = ref(null)
const userSearch = ref('')
const editForm = ref({
  username: '',
  email: '',
  password: ''
})

// Filters
const statusFilter = ref('')
const dateFilter = ref('')
const searchFilter = ref('')

// Sorting
const sortField = ref('orderDate')
const sortDirection = ref('desc')

// Pagination
const currentPage = ref(1)
const itemsPerPage = ref(10)

// Computed properties
const pendingOrders = computed(() => {
  return orders.value.filter(order => order.status === 'pending').length
})
const totalRevenue = computed(() => {
  return orders.value.reduce((sum, order) => {
    return order.status !== 'cancelled' ? sum + order.total : sum
  }, 0)
})
const filteredOrders = computed(() => {
  let filtered = [...orders.value]
  if (statusFilter.value) {
    filtered = filtered.filter(order => order.status === statusFilter.value)
  }
  if (dateFilter.value) {
    const filterDate = new Date(dateFilter.value).toDateString()
    filtered = filtered.filter(order => {
      const orderDate = new Date(order.orderDate).toDateString()
      return orderDate === filterDate
    })
  }
  if (searchFilter.value) {
    const search = searchFilter.value.toLowerCase()
    filtered = filtered.filter(order => {
      return order.orderNumber.toLowerCase().includes(search) ||
             order.customerInfo.email.toLowerCase().includes(search) ||
             order.customerInfo.firstName.toLowerCase().includes(search) ||
             order.customerInfo.lastName.toLowerCase().includes(search)
    })
  }
  filtered.sort((a, b) => {
    let aValue = a[sortField.value]
    let bValue = b[sortField.value]
    if (sortField.value === 'orderDate') {
      aValue = new Date(aValue)
      bValue = new Date(bValue)
    }
    if (sortDirection.value === 'asc') {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })
  return filtered
})
const totalPages = computed(() => {
  return Math.ceil(filteredOrders.value.length / itemsPerPage.value)
})
const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredOrders.value.slice(start, end)
})

// User management computed properties
const activeUsers = computed(() => {
  return users.value.length // Assuming all users are active for simplicity
})
const filteredUsers = computed(() => {
  if (!userSearch.value) {
    return users.value
  }
  const search = userSearch.value.toLowerCase()
  return users.value.filter(user => {
    return user.username.toLowerCase().includes(search) ||
           user.email.toLowerCase().includes(search) ||
           user.id.toLowerCase().includes(search)
  })
})

// Methods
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
function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
function sortBy(field) {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'asc'
  }
}
async function fetchOrders() {
  isLoading.value = true
  try {
    const response = await fetch('http://localhost:3001/orders')
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    orders.value = await response.json()
  } catch (error) {
    console.error('Error fetching orders:', error)
    alert('Failed to fetch orders. Please make sure json-server is running.')
  } finally {
    isLoading.value = false
  }
}
function refreshOrders() {
  fetchOrders()
}
async function updateOrderStatus(orderId, newStatus) {
  try {
    const response = await fetch(`http://localhost:3001/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: newStatus
      })
    })
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    // Update local state
    const orderIndex = orders.value.findIndex(order => order.id === orderId)
    if (orderIndex !== -1) {
      orders.value[orderIndex].status = newStatus
    }
  } catch (error) {
    console.error('Error updating order status:', error)
    alert('Failed to update order status.')
  }
}
async function updateShippingStatus(orderId, newStatus) {
  try {
    const response = await fetch(`http://localhost:3001/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        shippingStatus: newStatus
      })
    })
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    // Update local state
    const orderIndex = orders.value.findIndex(order => order.id === orderId)
    if (orderIndex !== -1) {
      orders.value[orderIndex].shippingStatus = newStatus
    }
  } catch (error) {
    console.error('Error updating shipping status:', error)
    alert('Failed to update shipping status.')
  }
}
function viewOrderDetails(order) {
  selectedOrder.value = order
}
function closeOrderDetails() {
  selectedOrder.value = null
}
async function deleteOrder(orderId) {
  if (!confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
    return
  }
  try {
    const response = await fetch(`http://localhost:3001/orders/${orderId}`, {
      method: 'DELETE'
    })
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    // Remove from local state
    orders.value = orders.value.filter(order => order.id !== orderId)
    alert('Order deleted successfully.')
  } catch (error) {
    console.error('Error deleting order:', error)
    alert('Failed to delete order.')
  }
}

// User management methods
async function fetchUsers() {
  isLoadingUsers.value = true
  try {
    const response = await fetch('http://localhost:3001/users')
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    users.value = await response.json()
  } catch (error) {
    console.error('Error fetching users:', error)
    alert('Failed to fetch users. Please make sure json-server is running.')
  } finally {
    isLoadingUsers.value = false
  }
}

function refreshUsers() {
  fetchUsers()
}

function viewUserDetails(user) {
  selectedUser.value = user
}

function closeUserDetails() {
  selectedUser.value = null
}

function editUser(user) {
  editingUser.value = user
  editForm.value = {
    username: user.username,
    email: user.email,
    password: ''
  }
}

function closeEditUser() {
  editingUser.value = null
  editForm.value = {
    username: '',
    email: '',
    password: ''
  }
}

async function saveUserChanges() {
  try {
    const updateData = {
      username: editForm.value.username,
      email: editForm.value.email
    }
    
    // Only include password if it's not empty
    if (editForm.value.password) {
      updateData.password = editForm.value.password
    }

    const response = await fetch(`http://localhost:3001/users/${editingUser.value.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData)
    })
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    // Update local state
    const userIndex = users.value.findIndex(user => user.id === editingUser.value.id)
    if (userIndex !== -1) {
      users.value[userIndex] = {
        ...users.value[userIndex],
        ...updateData
      }
    }
    
    closeEditUser()
    alert('User updated successfully.')
  } catch (error) {
    console.error('Error updating user:', error)
    alert('Failed to update user.')
  }
}

async function deleteUser(userId) {
  if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
    return
  }
  try {
    const response = await fetch(`http://localhost:3001/users/${userId}`, {
      method: 'DELETE'
    })
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    // Remove from local state
    users.value = users.value.filter(user => user.id !== userId)
    alert('User deleted successfully.')
  } catch (error) {
    console.error('Error deleting user:', error)
    alert('Failed to delete user.')
  }
}
// Initialize
onMounted(() => {
  fetchOrders()
  fetchUsers()
})

function logout() {
  // Clear any stored authentication data
  localStorage.removeItem('adminToken')
  sessionStorage.removeItem('adminToken')
  
  // Redirect to login page
  router.push('/login')
}
</script>

<style scoped>
.admin-bg {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 0;
}
.admin-layout {
  display: flex;
  min-height: 100vh;
}
.sidebar {
  width: 220px;
  background: linear-gradient(135deg, #7c4dff 0%, #651fff 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding: 0 0 20px 0;
  box-shadow: 2px 0 16px rgba(124,77,255,0.07);
}
.sidebar-brand {
  font-size: 2rem;
  font-weight: bold;
  padding: 32px 0 24px 0;
  text-align: center;
  letter-spacing: 2px;
  color: #fff;
}
.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}
.sidebar-nav button {
  background: none;
  border: none;
  color: #fff;
  font-size: 1.1rem;
  font-weight: 600;
  padding: 16px 24px;
  text-align: left;
  cursor: pointer;
  border-left: 4px solid transparent;
  transition: background 0.2s, border-color 0.2s;
  display: flex;
  align-items: center;
  gap: 10px;
}
.sidebar-nav button.active, .sidebar-nav button:focus {
  background: #ece6ff22;
  border-left: 4px solid #fff;
}
.sidebar-footer {
  padding: 16px 24px 0 24px;
}
.logout-btn {
  background: #fff3e0;
  color: #ff9800;
  border: none;
  padding: 12px 0;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 700;
  width: 100%;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.logout-btn:hover {
  background: #ff9800;
  color: #fff;
}
.admin-main {
  flex: 1;
  background: #f7f7fa;
  padding: 40px 32px 32px 32px;
  min-height: 100vh;
  overflow-x: auto;
}
.dashboard-section h1 {
  color: #7c4dff;
  font-size: 2.2rem;
  margin-bottom: 2rem;
}
.dashboard-stats {
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
}
.dashboard-stats .stat-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgba(124,77,255,0.08);
  padding: 32px 40px;
  min-width: 180px;
  text-align: center;
}
.dashboard-stats .stat-card h3 {
  color: #7c4dff;
  font-size: 2.1rem;
  margin-bottom: 0.5rem;
}
.dashboard-stats .stat-card p {
  color: #444;
  font-size: 1.1rem;
  margin: 0;
}
.users-section {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgba(124,77,255,0.08);
  padding: 32px 40px;
  min-width: 300px;
  max-width: 600px;
  margin: 0 auto;
  margin-top: 2rem;
  text-align: center;
}
.user-placeholder {
  color: #888;
  font-size: 1.2rem;
  margin-top: 2rem;
}

/* User Management Styles */
.users-section {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px 0 rgba(124,77,255,0.08);
  padding: 32px 40px;
  margin-top: 2rem;
  text-align: left;
  max-width: none;
  min-width: auto;
}

.users-section h2 {
  color: #7c4dff;
  font-size: 1.8rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.user-stats {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.user-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 20px;
  flex-wrap: wrap;
}

.search-box {
  flex: 1;
  min-width: 300px;
}

.search-input {
  width: 100%;
  padding: 10px 15px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
}

.users-table-container {
  overflow-x: auto;
}

.users-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 20px;
}

.users-table th {
  background: #f8f9fa;
  padding: 12px 8px;
  text-align: left;
  font-weight: 600;
  color: #555;
  border-bottom: 2px solid #dee2e6;
}

.users-table td {
  padding: 12px 8px;
  border-bottom: 1px solid #dee2e6;
  vertical-align: top;
}

.user-row:hover {
  background: #f8f9fa;
}

.edit-btn {
  background: #ffc107;
  color: #212529;
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  margin: 0 2px;
}

.edit-btn:hover {
  background: #e0a800;
}

.user-details-modal,
.edit-user-modal {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.edit-form {
  padding: 20px 0;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 600;
  color: #555;
}

.form-group input {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 20px;
}

.cancel-btn {
  background: #6c757d;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
}

.cancel-btn:hover {
  background: #5a6268;
}

.save-btn {
  background: #28a745;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
}

.save-btn:hover {
  background: #218838;
}

.no-users {
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 1.1rem;
}
/* Responsive */
@media (max-width: 900px) {
  .admin-layout {
    flex-direction: column;
  }
  .sidebar {
    flex-direction: row;
    width: 100vw;
    height: auto;
    padding: 0;
    box-shadow: none;
    border-radius: 0;
  }
  .sidebar-brand {
    font-size: 1.3rem;
    padding: 16px 0 8px 0;
  }
  .sidebar-nav {
    flex-direction: row;
    gap: 0;
    justify-content: space-around;
    width: 100vw;
  }
  .sidebar-nav button {
    padding: 12px 8px;
    font-size: 1rem;
    border-left: none;
    border-bottom: 4px solid transparent;
  }
  .sidebar-nav button.active, .sidebar-nav button:focus {
    background: #ece6ff22;
    border-bottom: 4px solid #fff;
    border-left: none;
  }
  .sidebar-footer {
    padding: 8px 8px 0 8px;
  }
  .admin-main {
    padding: 24px 8px 8px 8px;
  }
  .dashboard-stats .stat-card {
    padding: 18px 10px;
    min-width: 120px;
  }
  .users-section {
    padding: 18px 10px;
  }
}
/* Keep existing styles for orders, products, modal, etc. */
.admin-bg {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.admin-container {
  max-width: 1400px;
  margin: 0 auto;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.admin-header {
  background: linear-gradient(90deg, #7c4dff 0%, #651fff 100%);
  color: white;
  padding: 30px;
  text-align: center;
}

.admin-header h1 {
  margin: 0 0 20px 0;
  font-size: 2.2rem;
}

.admin-tabs {
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}
.admin-tabs button {
  background: #ece6ff;
  color: #7c4dff;
  border: none;
  padding: 0.7rem 2rem;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.admin-tabs button.active, .admin-tabs button:focus {
  background: #7c4dff;
  color: #fff;
}

.header-stats {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.stat-card {
  background: rgba(255, 255, 255, 0.15);
  padding: 20px;
  border-radius: 8px;
  min-width: 120px;
}

.stat-card h3 {
  margin: 0;
  font-size: 1.8rem;
  font-weight: bold;
}

.stat-card p {
  margin: 5px 0 0 0;
  opacity: 0.9;
}

.refresh-btn {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s;
}

.refresh-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.3);
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.filters-section {
  padding: 20px 30px;
  background: #f8f9fa;
  border-bottom: 1px solid #dee2e6;
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  min-width: 200px;
}

.filter-group label {
  margin-bottom: 5px;
  font-weight: 600;
  color: #555;
}

.filter-group select,
.filter-group input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.orders-section {
  padding: 30px;
}

.loading, .no-orders {
  text-align: center;
  padding: 40px;
  color: #666;
  font-size: 1.1rem;
}

.orders-table-container {
  overflow-x: auto;
}

.orders-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 20px;
}

.orders-table th {
  background: #f8f9fa;
  padding: 12px 8px;
  text-align: left;
  font-weight: 600;
  color: #555;
  border-bottom: 2px solid #dee2e6;
  cursor: pointer;
  user-select: none;
  position: relative;
}

.orders-table th:hover {
  background: #e9ecef;
}

.sort-icon {
  position: absolute;
  right: 4px;
  font-size: 12px;
}

.orders-table td {
  padding: 12px 8px;
  border-bottom: 1px solid #dee2e6;
  vertical-align: top;
}

.order-row:hover {
  background: #f8f9fa;
}

.order-number {
  font-weight: 600;
  color: #7c4dff;
}

.customer-info {
  min-width: 160px;
}

.customer-name {
  font-weight: 600;
  color: #333;
}

.customer-email {
  font-size: 0.9rem;
  color: #666;
}

.items-summary {
  max-width: 200px;
}

.item-line {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 2px;
}

.order-total {
  font-weight: 600;
  color: #28a745;
}

.status-select, .shipping-select {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
  min-width: 100px;
}

.status-pending { border-left: 4px solid #ffc107; }
.status-processing { border-left: 4px solid #17a2b8; }
.status-shipped { border-left: 4px solid #007bff; }
.status-delivered { border-left: 4px solid #28a745; }
.status-cancelled { border-left: 4px solid #dc3545; }

.action-buttons {
  display: flex;
  gap: 5px;
}

.view-btn, .delete-btn {
  padding: 4px 8px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
}

.view-btn {
  background: #007bff;
  color: white;
}

.view-btn:hover {
  background: #0056b3;
}

.delete-btn {
  background: #dc3545;
  color: white;
}

.delete-btn:hover {
  background: #c82333;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 20px;
}

.page-btn {
  padding: 8px 16px;
  border: 1px solid #7c4dff;
  background: white;
  color: #7c4dff;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
}

.page-btn:hover:not(:disabled) {
  background: #7c4dff;
  color: white;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #666;
  font-weight: 600;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.order-details-modal {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  border-bottom: 1px solid #dee2e6;
  background: #f8f9fa;
}

.modal-header h2 {
  margin: 0;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: #333;
}

.modal-content {
  padding: 30px;
}

.details-section {
  margin-bottom: 30px;
}

.details-section h3 {
  margin: 0 0 15px 0;
  color: #333;
  border-bottom: 2px solid #7c4dff;
  padding-bottom: 5px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
}

.info-item {
  padding: 10px;
  background: #f8f9fa;
  border-radius: 4px;
}

.status-badge {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.items-table {
  width: 100%;
  border-collapse: collapse;
}

.items-table th,
.items-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #dee2e6;
}

.items-table th {
  background: #f8f9fa;
  font-weight: 600;
}

.total-row {
  background: #f8f9fa;
  font-weight: 600;
}

.product-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1.5rem;
  margin: 1.5rem 0 0 0;
  justify-content: center;
  align-items: center;
}
.product-actions button {
  background: #fff3e0;
  color: #ff9800;
  border: none;
  padding: 1.2rem 0;
  border-radius: 10px;
  font-size: 1.15rem;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(255, 152, 0, 0.08);
  cursor: pointer;
  transition: background 0.2s, color 0.2s, box-shadow 0.2s;
  outline: none;
}
.product-actions button.active, .product-actions button:focus {
  background: #ff9800;
  color: #fff;
  box-shadow: 0 4px 16px rgba(255, 152, 0, 0.15);
}
.product-actions button:hover:not(.active) {
  background: #ffe0b2;
  color: #fb8c00;
}

@media (max-width: 768px) {
  .admin-container {
    margin: 10px;
    border-radius: 8px;
  }
  
  .admin-header {
    padding: 20px;
  }
  
  .admin-header h1 {
    font-size: 1.8rem;
  }
  
  .header-stats {
    gap: 15px;
  }
  
  .filters-section {
    padding: 15px;
    flex-direction: column;
    gap: 15px;
  }
  
  .filter-group {
    min-width: auto;
  }
  
  .orders-section {
    padding: 15px;
  }
  
  .orders-table th,
  .orders-table td {
    padding: 8px 4px;
    font-size: 14px;
  }
  
  .customer-info,
  .items-summary {
    min-width: auto;
    max-width: 120px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .modal-content {
    padding: 20px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>