const express = require('express');
const router = express.Router();
const systemService = require('../services/systemService');

// Get device/system status
router.get('/status', async (req, res) => {
  try {
    const status = systemService.getSystemStatus();
    res.json({
      success: true,
      status: status,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error getting device status:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting device status',
      error: error.message
    });
  }
});

// Get system information
router.get('/info', async (req, res) => {
  try {
    const info = systemService.getSystemInfo();
    res.json({
      success: true,
      info: info
    });
  } catch (error) {
    console.error('Error getting system info:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting system info',
      error: error.message
    });
  }
});

// Execute system action
router.post('/action', async (req, res) => {
  try {
    const { action, parameters = {} } = req.body;

    if (!action) {
      return res.status(400).json({
        success: false,
        message: 'Action is required'
      });
    }

    const result = await systemService.executeAction(action, parameters);
    
    res.json({
      success: true,
      action: action,
      parameters: parameters,
      result: result
    });

  } catch (error) {
    console.error('Error executing action:', error);
    res.status(500).json({
      success: false,
      message: 'Error executing action',
      error: error.message
    });
  }
});

// Get running processes
router.get('/processes', async (req, res) => {
  try {
    const result = await systemService.executeAction('get_running_processes');
    res.json({
      success: true,
      processes: result.processes
    });
  } catch (error) {
    console.error('Error getting processes:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting processes',
      error: error.message
    });
  }
});

// Control volume
router.post('/volume', async (req, res) => {
  try {
    const { action, level } = req.body;

    if (!action) {
      return res.status(400).json({
        success: false,
        message: 'Volume action is required (up, down, set)'
      });
    }

    const result = await systemService.executeAction('control_volume', { action, level });
    
    res.json({
      success: true,
      action: action,
      level: level,
      result: result
    });

  } catch (error) {
    console.error('Error controlling volume:', error);
    res.status(500).json({
      success: false,
      message: 'Error controlling volume',
      error: error.message
    });
  }
});

// Send notification
router.post('/notify', async (req, res) => {
  try {
    const { title = 'Jarvis', message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Notification message is required'
      });
    }

    const result = await systemService.executeAction('send_notification', { title, message });
    
    res.json({
      success: true,
      title: title,
      message: message,
      result: result
    });

  } catch (error) {
    console.error('Error sending notification:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending notification',
      error: error.message
    });
  }
});

module.exports = router;
