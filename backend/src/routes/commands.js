const express = require('express');
const router = express.Router();
const voiceService = require('../services/voiceService');
const systemService = require('../services/systemService');

// Process voice/text command
router.post('/process', async (req, res) => {
  try {
    const { command, type = 'text' } = req.body;

    if (!command) {
      return res.status(400).json({
        success: false,
        message: 'Command is required'
      });
    }

    // Process the command
    const result = await voiceService.processCommand(command);
    
    let systemResult = null;
    if (result.action) {
      try {
        systemResult = await systemService.executeAction(result.action, result.parameters);
      } catch (error) {
        console.error('System action error:', error);
        return res.json({
          success: false,
          message: 'Failed to execute command',
          error: error.message,
          response: result.response
        });
      }
    }

    res.json({
      success: true,
      command: command,
      type: type,
      action: result.action,
      parameters: result.parameters,
      response: result.response,
      systemResult: systemResult
    });

  } catch (error) {
    console.error('Command processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing command',
      error: error.message
    });
  }
});

// Get available commands
router.get('/available', (req, res) => {
  try {
    const commands = voiceService.getAvailableCommands();
    res.json({
      success: true,
      commands: commands
    });
  } catch (error) {
    console.error('Error getting available commands:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting available commands',
      error: error.message
    });
  }
});

// Get system capabilities
router.get('/capabilities', (req, res) => {
  try {
    const capabilities = {
      systemActions: systemService.supportedActions || [],
      voiceCommands: voiceService.getAvailableCommands(),
      platform: process.platform,
      features: [
        'Voice recognition',
        'Text commands',
        'Application control',
        'File management',
        'System monitoring',
        'Volume control',
        'Notifications',
        'Power management'
      ]
    };

    res.json({
      success: true,
      capabilities: capabilities
    });
  } catch (error) {
    console.error('Error getting capabilities:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting capabilities',
      error: error.message
    });
  }
});

module.exports = router;
