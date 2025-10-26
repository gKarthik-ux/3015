# API Documentation

## Overview

The Jarvis Assistant API provides endpoints for voice command processing, device control, and system monitoring. The API uses both HTTP REST endpoints and WebSocket connections for real-time communication.

**Base URL:** `http://localhost:3001`

## Authentication

Currently, the API uses simple authentication for demonstration purposes. In production, implement proper JWT authentication.

### Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "username": "admin",
  "password": "jarvis123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "demo-token-1234567890",
  "user": {
    "id": 1,
    "username": "admin",
    "role": "admin"
  }
}
```

## REST API Endpoints

### Health Check

#### Get API Status
```http
GET /api/health
```

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2023-12-07T12:00:00.000Z",
  "version": "1.0.0"
}
```

### Commands

#### Process Command
```http
POST /api/commands/process
```

**Request Body:**
```json
{
  "command": "open calculator",
  "type": "text"
}
```

**Response:**
```json
{
  "success": true,
  "command": "open calculator",
  "type": "text",
  "action": "open_application",
  "parameters": {
    "app": "calculator"
  },
  "response": "Opening calculator",
  "systemResult": {
    "success": true,
    "message": "Opened calculator"
  }
}
```

#### Get Available Commands
```http
GET /api/commands/available
```

**Response:**
```json
{
  "success": true,
  "commands": [
    "Open/Close applications: \"open calculator\", \"close notepad\"",
    "Volume control: \"volume up\", \"volume down\", \"set volume to 50\"",
    "File management: \"list files\", \"create file test.txt\", \"delete file.txt\"",
    "System info: \"system info\", \"show processes\"",
    "Notifications: \"notify Hello world\"",
    "Power management: \"shutdown computer\", \"restart system\", \"sleep pc\"",
    "General: \"hello jarvis\", \"what time is it\", \"what can you do\""
  ]
}
```

#### Get System Capabilities
```http
GET /api/commands/capabilities
```

**Response:**
```json
{
  "success": true,
  "capabilities": {
    "systemActions": [
      "open_application",
      "close_application",
      "get_system_info",
      "control_volume",
      "take_screenshot",
      "list_files",
      "create_file",
      "delete_file",
      "send_notification",
      "get_running_processes",
      "shutdown",
      "restart",
      "sleep"
    ],
    "voiceCommands": [...],
    "platform": "win32",
    "features": [
      "Voice recognition",
      "Text commands",
      "Application control",
      "File management",
      "System monitoring",
      "Volume control",
      "Notifications",
      "Power management"
    ]
  }
}
```

### Devices

#### Get Device Status
```http
GET /api/devices/status
```

**Response:**
```json
{
  "success": true,
  "status": {
    "cpu": {
      "count": 8,
      "model": "Intel Core i7-9700K",
      "speed": 3600
    },
    "memory": {
      "total": 17179869184,
      "free": 8589934592,
      "used": 8589934592,
      "percentage": 50
    },
    "uptime": 86400,
    "platform": "win32",
    "hostname": "DESKTOP-ABC123"
  },
  "timestamp": "2023-12-07T12:00:00.000Z"
}
```

#### Get System Information
```http
GET /api/devices/info
```

**Response:**
```json
{
  "success": true,
  "info": {
    "platform": "win32",
    "architecture": "x64",
    "cpus": 8,
    "totalMemory": "16 GB",
    "freeMemory": "8 GB",
    "uptime": "24 hours",
    "hostname": "DESKTOP-ABC123",
    "username": "user",
    "homeDirectory": "C:\\Users\\user"
  }
}
```

#### Execute System Action
```http
POST /api/devices/action
```

**Request Body:**
```json
{
  "action": "open_application",
  "parameters": {
    "app": "calculator"
  }
}
```

**Response:**
```json
{
  "success": true,
  "action": "open_application",
  "parameters": {
    "app": "calculator"
  },
  "result": {
    "success": true,
    "message": "Opened calculator"
  }
}
```

#### Control Volume
```http
POST /api/devices/volume
```

**Request Body:**
```json
{
  "action": "up",
  "level": 50
}
```

**Response:**
```json
{
  "success": true,
  "action": "up",
  "level": 50,
  "result": {
    "success": true,
    "message": "Volume up executed"
  }
}
```

#### Send Notification
```http
POST /api/devices/notify
```

**Request Body:**
```json
{
  "title": "Jarvis",
  "message": "Hello from API!"
}
```

**Response:**
```json
{
  "success": true,
  "title": "Jarvis",
  "message": "Hello from API!",
  "result": {
    "success": true,
    "message": "Notification sent"
  }
}
```

## WebSocket API

Connect to WebSocket at: `ws://localhost:3001`

### Events

#### Client to Server Events

**voice-command**
```javascript
socket.emit('voice-command', {
  command: "open calculator"
});
```

**text-command**
```javascript
socket.emit('text-command', {
  command: "volume up"
});
```

**device-status**
```javascript
socket.emit('device-status');
```

#### Server to Client Events

**connect**
```javascript
socket.on('connect', () => {
  console.log('Connected to server');
});
```

**disconnect**
```javascript
socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});
```

**command-result**
```javascript
socket.on('command-result', (result) => {
  console.log('Command result:', result);
  // result = {
  //   success: true,
  //   response: "Opening calculator",
  //   result: { success: true, message: "Opened calculator" }
  // }
});
```

**device-status-update**
```javascript
socket.on('device-status-update', (status) => {
  console.log('System status:', status);
  // status = { cpu: {...}, memory: {...}, uptime: 86400, ... }
});
```

## Supported System Actions

### Application Control
- `open_application` - Open an application
- `close_application` - Close an application

### Volume Control
- `control_volume` - Control system volume (up, down, set)

### File Operations
- `list_files` - List files in a directory
- `create_file` - Create a new file
- `delete_file` - Delete a file

### System Information
- `get_system_info` - Get detailed system information
- `get_running_processes` - Get list of running processes

### Screenshots
- `take_screenshot` - Capture desktop screenshot

### Notifications
- `send_notification` - Send system notification

### Power Management
- `shutdown` - Shutdown the system
- `restart` - Restart the system
- `sleep` - Put system to sleep

## Voice Commands

The system recognizes natural language commands. Examples:

### Application Commands
- "open calculator"
- "launch notepad"
- "start firefox"
- "close chrome"
- "quit word"

### Volume Commands
- "volume up"
- "volume down"
- "set volume to 50"
- "mute"

### File Commands
- "list files"
- "show files in Documents"
- "create file test.txt"
- "delete file.txt"

### System Commands
- "system info"
- "show processes"
- "take screenshot"

### Power Commands
- "shutdown computer"
- "restart system"
- "sleep pc"

### General Commands
- "hello jarvis"
- "what time is it"
- "what can you do"

## Error Handling

All API responses include a `success` field. On error:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

### Common Error Codes

- **400 Bad Request** - Invalid request parameters
- **401 Unauthorized** - Authentication required
- **404 Not Found** - Endpoint not found
- **500 Internal Server Error** - Server error

## Rate Limiting

Currently, no rate limiting is implemented. In production, implement appropriate rate limiting based on your needs.

## CORS

The API supports CORS for cross-origin requests. Configure allowed origins in the backend `.env` file:

```env
CORS_ORIGIN=http://localhost:3000,http://localhost:3002
```
