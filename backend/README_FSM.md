# FSM (Finite State Machine) Integration

This project now includes a comprehensive Finite State Machine (FSM) implementation using XState for managing authentication, user management, and product management operations.

## 🏗️ Architecture Overview

The FSM integration consists of three main state machines:

1. **Authentication Machine** (`authMachine`) - Handles user signup, login, logout, and token refresh
2. **User Management Machine** (`userMachine`) - Manages user CRUD operations
3. **Product Management Machine** (`productMachine`) - Handles product CRUD operations

## 🔧 Installation

Install the required dependencies:

```bash
cd backend
npm install
```

The following dependencies are added for FSM support:
- `xstate` - State machine library
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT token management

## 🚀 Getting Started

### 1. Start the Server

```bash
npm start
```

The server will start on `http://localhost:3001` with FSM integration active.

### 2. Test the FSM

Run the test script to verify FSM functionality:

```bash
node test_fsm.js
```

## 📊 State Machines

### Authentication Machine

**States:**
- `idle` - Initial state, ready for authentication actions
- `signingUp` - Processing user registration
- `signedUp` - User successfully registered
- `loggingIn` - Processing user login
- `loggedIn` - User authenticated and logged in
- `refreshingToken` - Refreshing JWT token
- `loggedOut` - User logged out
- `error` - Error state

**Events:**
- `SIGNUP` - Start user registration
- `LOGIN` - Start user login
- `LOGOUT` - Logout user
- `REFRESH_TOKEN` - Refresh JWT token
- `CANCEL` - Cancel current operation
- `RETRY` - Retry after error

### User Management Machine

**States:**
- `idle` - Initial state
- `loadingUsers` - Fetching all users
- `usersLoaded` - Users successfully loaded
- `loadingUser` - Fetching specific user
- `userLoaded` - Specific user loaded
- `updatingUser` - Updating user
- `userUpdated` - User successfully updated
- `deletingUser` - Deleting user
- `userDeleted` - User successfully deleted
- `error` - Error state

**Events:**
- `FETCH_USERS` - Load all users
- `FETCH_USER` - Load specific user
- `UPDATE_USER` - Update user
- `DELETE_USER` - Delete user
- `RETRY` - Retry after error

### Product Management Machine

**States:**
- `idle` - Initial state
- `loadingProducts` - Fetching all products
- `productsLoaded` - Products successfully loaded
- `loadingProduct` - Fetching specific product
- `productLoaded` - Specific product loaded
- `creatingProduct` - Creating new product
- `productCreated` - Product successfully created
- `updatingProduct` - Updating product
- `productUpdated` - Product successfully updated
- `deletingProduct` - Deleting product
- `productDeleted` - Product successfully deleted
- `error` - Error state

**Events:**
- `FETCH_PRODUCTS` - Load all products
- `FETCH_PRODUCT` - Load specific product
- `CREATE_PRODUCT` - Create new product
- `UPDATE_PRODUCT` - Update product
- `DELETE_PRODUCT` - Delete product
- `RETRY` - Retry after error

## 🔌 API Endpoints

### Authentication Endpoints

#### POST `/auth/signup`
Register a new user.

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "abc123",
    "username": "john_doe",
    "email": "john@example.com"
  }
}
```

#### POST `/auth/login`
Authenticate user and get JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "abc123",
    "username": "john_doe",
    "email": "john@example.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### POST `/auth/logout`
Logout user (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### POST `/auth/refresh`
Refresh JWT token.

**Request Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### FSM User Management Endpoints

#### GET `/fsm/users`
Get all users (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
[
  {
    "id": "abc123",
    "username": "john_doe",
    "email": "john@example.com"
  }
]
```

#### GET `/fsm/users/:id`
Get specific user (requires authentication).

#### PUT `/fsm/users/:id`
Update user (requires authentication).

#### DELETE `/fsm/users/:id`
Delete user (requires authentication).

### FSM Product Management Endpoints

#### GET `/fsm/products`
Get all products.

#### GET `/fsm/products/:id`
Get specific product.

#### POST `/fsm/products`
Create new product (requires authentication).

**Request Body:**
```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": 29.99,
  "category": "electronics"
}
```

#### PUT `/fsm/products/:id`
Update product (requires authentication).

#### DELETE `/fsm/products/:id`
Delete product (requires authentication).

### State Monitoring Endpoints

#### GET `/fsm/state/auth`
Get authentication machine state.

**Response:**
```json
{
  "state": "loggedIn",
  "context": {
    "user": { "id": "abc123", "username": "john_doe", "email": "john@example.com" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "error": null
  },
  "can": {
    "signup": false,
    "login": false,
    "logout": true,
    "refreshToken": true
  }
}
```

#### GET `/fsm/state/user`
Get user management machine state.

#### GET `/fsm/state/product`
Get product management machine state.

#### GET `/health`
Health check with FSM status.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "fsm": {
    "auth": "loggedIn",
    "user": "usersLoaded",
    "product": "productsLoaded"
  }
}
```

## 🔐 Security Features

- **Password Hashing**: All passwords are hashed using bcrypt
- **JWT Authentication**: Secure token-based authentication
- **Token Refresh**: Automatic token refresh mechanism
- **Input Validation**: Proper validation for all inputs
- **Error Handling**: Comprehensive error handling and logging

## 🧪 Testing

### Manual Testing

1. **Test Authentication Flow:**
   ```bash
   # Signup
   curl -X POST http://localhost:3001/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"username":"testuser","email":"test@example.com","password":"password123"}'
   
   # Login
   curl -X POST http://localhost:3001/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"password123"}'
   ```

2. **Test FSM State Monitoring:**
   ```bash
   curl http://localhost:3001/fsm/state/auth
   curl http://localhost:3001/fsm/state/user
   curl http://localhost:3001/fsm/state/product
   ```

3. **Test Protected Endpoints:**
   ```bash
   # Get users (requires token)
   curl -X GET http://localhost:3001/fsm/users \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

### Automated Testing

Run the FSM test suite:

```bash
node test_fsm.js
```

## 🔄 State Transitions

### Authentication Flow
```
idle → signingUp → signedUp → loggingIn → loggedIn
  ↓        ↓         ↓         ↓         ↓
loggedOut ← error ← error ← error ← refreshingToken
```

### User Management Flow
```
idle → loadingUsers → usersLoaded
  ↓         ↓            ↓
loadingUser → userLoaded → updatingUser → userUpdated
  ↓            ↓            ↓
deletingUser → userDeleted
  ↓
error
```

### Product Management Flow
```
idle → loadingProducts → productsLoaded
  ↓          ↓              ↓
loadingProduct → productLoaded → updatingProduct → productUpdated
  ↓             ↓               ↓
creatingProduct → productCreated
  ↓
deletingProduct → productDeleted
  ↓
error
```

## 🛠️ Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
JWT_SECRET=your-super-secret-jwt-key
PORT=3001
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_database
```

### Database Setup

Ensure your database tables are created with the correct schema. The FSM will work with the existing database structure.

## 📝 Error Handling

The FSM provides comprehensive error handling:

- **Validation Errors**: Invalid input data
- **Authentication Errors**: Invalid credentials or tokens
- **Database Errors**: Connection or query failures
- **State Errors**: Invalid state transitions

All errors are properly logged and returned with appropriate HTTP status codes.

## 🔍 Monitoring and Debugging

### State Monitoring
Use the `/fsm/state/*` endpoints to monitor machine states in real-time.

### Logging
The FSM provides detailed logging for:
- State transitions
- Service invocations
- Error conditions
- Performance metrics

### Health Checks
Use `/health` endpoint to monitor overall system health including FSM status.

## 🚀 Production Considerations

1. **Security**: Change default JWT secret in production
2. **Performance**: Consider implementing caching for frequently accessed data
3. **Monitoring**: Add proper logging and monitoring for production
4. **Scaling**: Consider using Redis for session management in distributed environments
5. **Rate Limiting**: Implement rate limiting for authentication endpoints

## 🤝 Contributing

When adding new features:

1. Define the state machine structure
2. Implement services for business logic
3. Add appropriate actions for state updates
4. Create API endpoints that use the FSM
5. Add comprehensive tests
6. Update documentation

## 📚 Additional Resources

- [XState Documentation](https://xstate.js.org/)
- [JWT.io](https://jwt.io/)
- [bcrypt.js Documentation](https://github.com/dcodeIO/bcrypt.js/)
- [Express.js Documentation](https://expressjs.com/) 