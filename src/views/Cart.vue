<template>
  <div class="cartbg">
    <div class="cart-container">
      <h1>Your Cart</h1>
      <div v-if="cart.length === 0" class="empty-cart">Your cart is empty.</div>
      <div v-else>
        <table class="cart-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in cart" :key="item.id">
              <td>{{ item.name }}</td>
              <td>{{ formatPrice(item.price) }}</td>
              <td>{{ item.quantity }}</td>
              <td>{{ formatPrice(item.price * item.quantity) }}</td>
              <td><button @click="removeFromCart(item.id)" class="remove-btn">Remove</button></td>
            </tr>
          </tbody>
        </table>
        <div class="cart-total">
          <strong>Total: {{ formatPrice(cartTotal) }}</strong>
        </div>
        <div class="cart-actions">
          <button class="clear-cart-btn" @click="clearCart">Clear Cart</button>
          <button class="checkout-btn" @click="showCheckout = true">Proceed to Checkout</button>
        </div>
      </div>
    </div>

    <!-- Checkout Modal -->
    <div v-if="showCheckout" class="checkout-overlay" @click="closeCheckout">
      <div class="checkout-modal" @click.stop>
        <div class="checkout-header">
          <h2>Checkout</h2>
          <button class="close-btn" @click="closeCheckout">&times;</button>
        </div>
        
        <div class="checkout-content">
          <!-- Order Summary -->
          <div class="order-summary">
            <h3>Order Summary</h3>
            <div class="summary-items">
              <div v-for="item in cart" :key="item.id" class="summary-item">
                <span>{{ item.name }} ({{ item.quantity }}x)</span>
                <span>{{ formatPrice(item.price * item.quantity) }}</span>
              </div>
            </div>
            <div class="summary-total">
              <strong>Total: {{ formatPrice(cartTotal) }}</strong>
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="errorMessage" class="error-message">
            {{ errorMessage }}
          </div>

          <!-- Checkout Form -->
          <form @submit.prevent="processCheckout" class="checkout-form">
            <div class="form-section">
              <h3>Shipping Information</h3>
              <div class="form-row">
                <div class="form-group">
                  <label for="firstName">First Name*</label>
                  <input 
                    type="text" 
                    id="firstName" 
                    v-model="checkoutForm.firstName" 
                    required
                  >
                </div>
                <div class="form-group">
                  <label for="lastName">Last Name*</label>
                  <input 
                    type="text" 
                    id="lastName" 
                    v-model="checkoutForm.lastName" 
                    required
                  >
                </div>
              </div>
              
              <div class="form-group">
                <label for="email">Email*</label>
                <input 
                  type="email" 
                  id="email" 
                  v-model="checkoutForm.email" 
                  required
                >
              </div>
              
              <div class="form-group">
                <label for="phone">Phone Number*</label>
                <input 
                  type="tel" 
                  id="phone" 
                  v-model="checkoutForm.phone" 
                  required
                >
              </div>
              
              <div class="form-group">
                <label for="address">Address*</label>
                <input 
                  type="text" 
                  id="address" 
                  v-model="checkoutForm.address" 
                  required
                >
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="city">City*</label>
                  <input 
                    type="text" 
                    id="city" 
                    v-model="checkoutForm.city" 
                    required
                  >
                </div>
                <div class="form-group">
                  <label for="zipCode">ZIP Code*</label>
                  <input 
                    type="text" 
                    id="zipCode" 
                    v-model="checkoutForm.zipCode" 
                    required
                  >
                </div>
              </div>
            </div>

            <div class="form-section">
              <h3>Payment Information</h3>
              <div class="form-group">
                <label for="cardNumber">Card Number*</label>
                <input 
                  type="text" 
                  id="cardNumber" 
                  v-model="checkoutForm.cardNumber" 
                  placeholder="1234 5678 9012 3456"
                  maxlength="19"
                  @input="formatCardNumber"
                  required
                >
              </div>
              
              <div class="form-row">
                <div class="form-group">
                  <label for="expiryDate">Expiry Date*</label>
                  <input 
                    type="text" 
                    id="expiryDate" 
                    v-model="checkoutForm.expiryDate" 
                    placeholder="MM/YY"
                    maxlength="5"
                    @input="formatExpiryDate"
                    required
                  >
                </div>
                <div class="form-group">
                  <label for="cvv">CVV*</label>
                  <input 
                    type="text" 
                    id="cvv" 
                    v-model="checkoutForm.cvv" 
                    placeholder="123"
                    maxlength="4"
                    required
                  >
                </div>
              </div>
              
              <div class="form-group">
                <label for="cardName">Name on Card*</label>
                <input 
                  type="text" 
                  id="cardName" 
                  v-model="checkoutForm.cardName" 
                  required
                >
              </div>
            </div>

            <div class="checkout-actions">
              <button type="button" class="cancel-btn" @click="closeCheckout">Cancel</button>
              <button type="submit" class="place-order-btn" :disabled="isProcessing">
                {{ isProcessing ? 'Processing...' : 'Place Order' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <div v-if="showSuccess" class="checkout-overlay" @click="closeSuccess">
      <div class="success-modal" @click.stop>
        <div class="success-content">
          <div class="success-icon">✓</div>
          <h2>Order Placed Successfully!</h2>
          <p>Thank you for your purchase. Your order has been saved to the database.</p>
          <div class="order-details">
            <p><strong>Order ID:</strong> {{ savedOrder.id }}</p>
            <p><strong>Order Number:</strong> {{ savedOrder.orderNumber }}</p>
            <p><strong>Total:</strong> {{ formatPrice(savedOrder.total) }}</p>
          </div>
          <p>You will receive an email confirmation shortly at {{ savedOrder.customerInfo.email }}</p>
          <button class="continue-btn" @click="closeSuccess">Continue Shopping</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useStore } from 'vuex'

const store = useStore()
const cart = computed(() => store.getters.cartItems)
const cartTotal = computed(() => store.getters.cartTotal)

const showCheckout = ref(false)
const showSuccess = ref(false)
const isProcessing = ref(false)
const errorMessage = ref('')
const savedOrder = ref(null)

const checkoutForm = ref({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  zipCode: '',
  cardNumber: '',
  expiryDate: '',
  cvv: '',
  cardName: ''
})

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

function removeFromCart(productId) {
  store.dispatch('removeProductFromCart', productId)
}

function clearCart() {
  store.dispatch('clearCart')
}

function closeCheckout() {
  showCheckout.value = false
  errorMessage.value = ''
}

function formatCardNumber(event) {
  let value = event.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '')
  let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value
  checkoutForm.value.cardNumber = formattedValue
}

function formatExpiryDate(event) {
  let value = event.target.value.replace(/\D/g, '')
  if (value.length >= 2) {
    value = value.substring(0, 2) + '/' + value.substring(2, 4)
  }
  checkoutForm.value.expiryDate = value
}

function generateOrderNumber() {
  return 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase()
}

function generateOrderId() {
  return Math.random().toString(36).substr(2, 4)
}

async function saveOrderToDatabase(orderData) {
  try {
    const response = await fetch('http://localhost:3001/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData)
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const savedOrder = await response.json()
    return savedOrder
  } catch (error) {
    console.error('Error saving order:', error)
    throw error
  }
}

async function processCheckout() {
  isProcessing.value = true
  errorMessage.value = ''
  
  try {
    // Create order data
    const orderData = {
      id: generateOrderId(),
      orderNumber: generateOrderNumber(),
      customerInfo: {
        firstName: checkoutForm.value.firstName,
        lastName: checkoutForm.value.lastName,
        email: checkoutForm.value.email,
        phone: checkoutForm.value.phone,
        address: {
          street: checkoutForm.value.address,
          city: checkoutForm.value.city,
          zipCode: checkoutForm.value.zipCode
        }
      },
      paymentInfo: {
        cardNumber: checkoutForm.value.cardNumber.replace(/\s/g, ''),
        cardName: checkoutForm.value.cardName,
        expiryDate: checkoutForm.value.expiryDate,
        // Note: In real app, never store CVV
        lastFourDigits: checkoutForm.value.cardNumber.slice(-4)
      },
      items: cart.value.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        total: item.price * item.quantity
      })),
      total: cartTotal.value,
      status: 'pending',
      orderDate: new Date().toISOString(),
      shippingStatus: 'processing'
    }

    // Save order to database
    const saved = await saveOrderToDatabase(orderData)
    savedOrder.value = saved

    // Clear cart after successful order
    store.dispatch('clearCart')
    
    // Reset form
    checkoutForm.value = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      zipCode: '',
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      cardName: ''
    }
    
    // Show success
    showCheckout.value = false
    showSuccess.value = true

  } catch (error) {
    console.error('Checkout error:', error)
    errorMessage.value = 'Failed to process order. Please check your connection and try again.'
  } finally {
    isProcessing.value = false
  }
}

function closeSuccess() {
  showSuccess.value = false
  savedOrder.value = null
}
</script>

<style scoped>
.cartbg {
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

.cart-container {
  background: #fff;
  padding: 32px 28px 28px 28px;
  border-radius: 18px;
  min-width: 350px;
  max-width: 800px;
  box-shadow: 0 8px 32px rgba(60, 60, 120, 0.18);
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  max-height: 90vh;
  overflow-y: auto;
}

.cart-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 18px;
}

.cart-table th, .cart-table td {
  padding: 10px 16px;
  border-bottom: 1px solid #ececec;
  text-align: left;
}

.cart-table th {
  background: #f7f7fa;
  color: #7c4dff;
  font-weight: 700;
}

.cart-table td {
  color: #333;
}

.remove-btn {
  padding: 6px 12px;
  background: #ff4757;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.2s;
}

.remove-btn:hover {
  background: #ff3838;
}

.cart-total {
  font-size: 1.2rem;
  color: #7c4dff;
  margin-bottom: 20px;
}

.cart-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.clear-cart-btn, .checkout-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.2s;
}

.clear-cart-btn {
  background: linear-gradient(90deg, #ff4757 0%, #ff3838 100%);
  color: #fff;
  box-shadow: 0 2px 8px rgba(255, 71, 87, 0.2);
}

.clear-cart-btn:hover {
  background: linear-gradient(90deg, #ff3838 0%, #ff4757 100%);
  box-shadow: 0 4px 16px rgba(255, 71, 87, 0.3);
}

.checkout-btn {
  background: linear-gradient(90deg, #7c4dff 0%, #651fff 100%);
  color: #fff;
  box-shadow: 0 2px 8px rgba(124, 77, 255, 0.2);
}

.checkout-btn:hover {
  background: linear-gradient(90deg, #651fff 0%, #7c4dff 100%);
  box-shadow: 0 4px 16px rgba(124, 77, 255, 0.3);
}

.empty-cart {
  color: #888;
  font-size: 1.1rem;
  margin: 18px 0;
}

/* Error Message */
.error-message {
  background: #ffe6e6;
  color: #d32f2f;
  padding: 12px 16px;
  border-radius: 6px;
  margin-bottom: 20px;
  border: 1px solid #ffcdd2;
}

/* Checkout Modal Styles */
.checkout-overlay {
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

.checkout-modal {
  background: #fff;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.checkout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #eee;
}

.checkout-header h2 {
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

.checkout-content {
  padding: 24px;
}

.order-summary {
  margin-bottom: 24px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.order-summary h3 {
  margin: 0 0 12px 0;
  color: #333;
}

.summary-items {
  margin-bottom: 12px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  color: #666;
}

.summary-total {
  border-top: 1px solid #ddd;
  padding-top: 8px;
  color: #7c4dff;
  font-size: 1.1rem;
}

.checkout-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-section h3 {
  margin: 0 0 16px 0;
  color: #333;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-group {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 6px;
  font-weight: 600;
  color: #555;
}

.form-group input {
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #7c4dff;
  box-shadow: 0 0 0 2px rgba(124, 77, 255, 0.1);
}

.checkout-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #eee;
}

.cancel-btn, .place-order-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.2s;
}

.cancel-btn {
  background: #f1f3f4;
  color: #5f6368;
}

.cancel-btn:hover {
  background: #e8eaed;
}

.place-order-btn {
  background: linear-gradient(90deg, #7c4dff 0%, #651fff 100%);
  color: #fff;
  box-shadow: 0 2px 8px rgba(124, 77, 255, 0.2);
}

.place-order-btn:hover:not(:disabled) {
  background: linear-gradient(90deg, #651fff 0%, #7c4dff 100%);
  box-shadow: 0 4px 16px rgba(124, 77, 255, 0.3);
}

.place-order-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Success Modal Styles */
.success-modal {
  background: #fff;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  max-width: 500px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.success-icon {
  width: 60px;
  height: 60px;
  background: #4caf50;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
  margin: 0 auto 20px;
}

.success-content h2 {
  color: #333;
  margin-bottom: 16px;
}

.success-content p {
  color: #666;
  margin-bottom: 16px;
}

.order-details {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 6px;
  margin: 16px 0;
}

.order-details p {
  margin: 8px 0;
  color: #333;
}

.continue-btn {
  padding: 12px 24px;
  background: linear-gradient(90deg, #7c4dff 0%, #651fff 100%);
  color: #fff;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  margin-top: 20px;
  transition: all 0.2s;
}

.continue-btn:hover {
  background: linear-gradient(90deg, #651fff 0%, #7c4dff 100%);
  box-shadow: 0 4px 16px rgba(124, 77, 255, 0.3);
}

@media (max-width: 768px) {
  .cart-container {
    margin: 20px;
    padding: 20px;
    min-width: auto;
  }
  
  .checkout-modal {
    margin: 20px;
    width: calc(100% - 40px);
  }
  
  .form-row {
    flex-direction: column;
    gap: 0;
  }
  
  .cart-actions {
    justify-content: center;
  }
  
  .checkout-actions {
    flex-direction: column;
  }
}
</style>