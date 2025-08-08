module.exports = `
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(10) PRIMARY KEY,
  orderNumber VARCHAR(50),
  customerInfo JSON,
  paymentInfo JSON,
  items JSON,
  total DECIMAL(10,2),
  status VARCHAR(50),
  orderDate DATETIME,
  shippingStatus VARCHAR(50)
);
`; 