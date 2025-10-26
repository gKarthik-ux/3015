require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');

const authRoutes = require('./routes/auth');
const commandRoutes = require('./routes/commands');
const deviceRoutes = require('./routes/devices');
const voiceService = require('./services/voiceService');
const systemService = require('./services/systemService');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/commands', commandRoutes);
app.use('/api/devices', deviceRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Handle voice commands
  socket.on('voice-command', async (data) => {
    try {
      console.log('Received voice command:', data);
      
      // Process voice command
      const result = await voiceService.processCommand(data.command);
      
      // Execute system command if needed
      if (result.action) {
        const systemResult = await systemService.executeAction(result.action, result.parameters);
        socket.emit('command-result', {
          success: true,
          result: systemResult,
          response: result.response
        });
      } else {
        socket.emit('command-result', {
          success: true,
          response: result.response
        });
      }
    } catch (error) {
      console.error('Error processing voice command:', error);
      socket.emit('command-result', {
        success: false,
        error: error.message
      });
    }
  });

  // Handle text commands
  socket.on('text-command', async (data) => {
    try {
      console.log('Received text command:', data);
      
      const result = await voiceService.processCommand(data.command);
      
      if (result.action) {
        const systemResult = await systemService.executeAction(result.action, result.parameters);
        socket.emit('command-result', {
          success: true,
          result: systemResult,
          response: result.response
        });
      } else {
        socket.emit('command-result', {
          success: true,
          response: result.response
        });
      }
    } catch (error) {
      console.error('Error processing text command:', error);
      socket.emit('command-result', {
        success: false,
        error: error.message
      });
    }
  });

  // Handle device status requests
  socket.on('device-status', () => {
    const status = systemService.getSystemStatus();
    socket.emit('device-status-update', status);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { error: err.message })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Jarvis Backend Server running on port ${PORT}`);
  console.log(`📡 WebSocket server ready for connections`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
});

module.exports = { app, server, io };
