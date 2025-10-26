class VoiceService {
  constructor() {
    this.commands = new Map();
    this.setupCommands();
  }

  setupCommands() {
    // System commands
    this.commands.set(/^(open|launch|start)\s+(.+)$/i, {
      action: 'open_application',
      parser: (matches) => ({ app: matches[2] }),
      response: (params) => `Opening ${params.app}`
    });

    this.commands.set(/^(close|quit|exit)\s+(.+)$/i, {
      action: 'close_application',
      parser: (matches) => ({ app: matches[2] }),
      response: (params) => `Closing ${params.app}`
    });

    this.commands.set(/^(system|computer)\s+(info|information|status)$/i, {
      action: 'get_system_info',
      parser: () => ({}),
      response: () => 'Getting system information'
    });

    // Volume controls
    this.commands.set(/^(volume|sound)\s+(up|increase)$/i, {
      action: 'control_volume',
      parser: () => ({ action: 'up' }),
      response: () => 'Increasing volume'
    });

    this.commands.set(/^(volume|sound)\s+(down|decrease|lower)$/i, {
      action: 'control_volume',
      parser: () => ({ action: 'down' }),
      response: () => 'Decreasing volume'
    });

    this.commands.set(/^(set|change)\s+(volume|sound)\s+to\s+(\d+)$/i, {
      action: 'control_volume',
      parser: (matches) => ({ action: 'set', level: parseInt(matches[3]) }),
      response: (params) => `Setting volume to ${params.level}%`
    });

    // File operations
    this.commands.set(/^(list|show)\s+(files|directory|folder)(?:\s+in\s+(.+))?$/i, {
      action: 'list_files',
      parser: (matches) => ({ directory: matches[3] || '.' }),
      response: (params) => `Listing files in ${params.directory || 'current directory'}`
    });

    this.commands.set(/^create\s+file\s+(.+)$/i, {
      action: 'create_file',
      parser: (matches) => ({ path: matches[1] }),
      response: (params) => `Creating file ${params.path}`
    });

    this.commands.set(/^delete\s+(file\s+)?(.+)$/i, {
      action: 'delete_file',
      parser: (matches) => ({ path: matches[2] }),
      response: (params) => `Deleting file ${params.path}`
    });

    // Notifications
    this.commands.set(/^(notify|notification|alert)\s+(.+)$/i, {
      action: 'send_notification',
      parser: (matches) => ({ 
        title: 'Jarvis Notification', 
        message: matches[2] 
      }),
      response: (params) => `Sending notification: ${params.message}`
    });

    // Process management
    this.commands.set(/^(show|list|get)\s+(processes|running\s+programs|tasks)$/i, {
      action: 'get_running_processes',
      parser: () => ({}),
      response: () => 'Getting running processes'
    });

    // System power
    this.commands.set(/^(shutdown|turn\s+off)\s+(computer|system|pc)$/i, {
      action: 'shutdown',
      parser: () => ({}),
      response: () => 'Shutting down the system'
    });

    this.commands.set(/^(restart|reboot)\s+(computer|system|pc)$/i, {
      action: 'restart',
      parser: () => ({}),
      response: () => 'Restarting the system'
    });

    this.commands.set(/^(sleep|suspend)\s+(computer|system|pc)$/i, {
      action: 'sleep',
      parser: () => ({}),
      response: () => 'Putting system to sleep'
    });

    // General responses
    this.commands.set(/^(hello|hi|hey)\s+(jarvis|assistant)$/i, {
      action: null,
      parser: () => ({}),
      response: () => 'Hello! How can I help you today?'
    });

    this.commands.set(/^(what|how)\s+(can\s+you\s+do|are\s+your\s+capabilities)$/i, {
      action: null,
      parser: () => ({}),
      response: () => 'I can help you control your computer, manage files, adjust settings, open applications, and much more. Just ask me what you need!'
    });

    this.commands.set(/^(what\s+time\s+is\s+it|current\s+time)$/i, {
      action: null,
      parser: () => ({}),
      response: () => `The current time is ${new Date().toLocaleTimeString()}`
    });

    this.commands.set(/^(what\s+date\s+is\s+it|current\s+date|today)$/i, {
      action: null,
      parser: () => ({}),
      response: () => `Today is ${new Date().toLocaleDateString()}`
    });
  }

  async processCommand(commandText) {
    console.log('Processing command:', commandText);

    if (!commandText || typeof commandText !== 'string') {
      return {
        action: null,
        parameters: {},
        response: 'I didn\'t understand that command. Could you please try again?'
      };
    }

    const normalizedCommand = commandText.trim().toLowerCase();

    // Check each command pattern
    for (const [pattern, config] of this.commands) {
      const matches = normalizedCommand.match(pattern);
      if (matches) {
        const parameters = config.parser(matches);
        const response = config.response(parameters);
        
        return {
          action: config.action,
          parameters,
          response
        };
      }
    }

    // Default response for unrecognized commands
    return {
      action: null,
      parameters: {},
      response: 'I\'m sorry, I don\'t understand that command. You can ask me to open applications, control volume, manage files, or get system information.'
    };
  }

  getAvailableCommands() {
    return [
      'Open/Close applications: "open calculator", "close notepad"',
      'Volume control: "volume up", "volume down", "set volume to 50"',
      'File management: "list files", "create file test.txt", "delete file.txt"',
      'System info: "system info", "show processes"',
      'Notifications: "notify Hello world"',
      'Power management: "shutdown computer", "restart system", "sleep pc"',
      'General: "hello jarvis", "what time is it", "what can you do"'
    ];
  }

  addCustomCommand(pattern, action, parser, responseGenerator) {
    this.commands.set(new RegExp(pattern, 'i'), {
      action,
      parser,
      response: responseGenerator
    });
  }
}

module.exports = new VoiceService();
