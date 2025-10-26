const express = require('express');
const router = express.Router();

// Simple auth endpoints (for demo purposes)
// In production, implement proper JWT authentication

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // Simple demo authentication
  if (username === 'admin' && password === 'jarvis123') {
    res.json({
      success: true,
      message: 'Login successful',
      token: 'demo-token-' + Date.now(),
      user: {
        id: 1,
        username: 'admin',
        role: 'admin'
      }
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
});

router.post('/register', (req, res) => {
  const { username, password, email } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Username and password are required'
    });
  }

  // Demo registration
  res.json({
    success: true,
    message: 'Registration successful',
    user: {
      id: Date.now(),
      username: username,
      email: email,
      role: 'user'
    }
  });
});

router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logout successful'
  });
});

router.get('/profile', (req, res) => {
  // Demo profile endpoint
  res.json({
    success: true,
    user: {
      id: 1,
      username: 'admin',
      email: 'admin@jarvis.com',
      role: 'admin',
      lastLogin: new Date().toISOString()
    }
  });
});

module.exports = router;
