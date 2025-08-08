module.exports = `
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(10) PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL
); 
`;
