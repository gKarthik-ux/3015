// Shared TypeScript types and interfaces
export interface Command {
  id: string | number;
  command: string;
  response: string;
  timestamp: string;
  success: boolean;
  systemResult?: any;
}

export interface SystemStatus {
  cpu: {
    count: number;
    model: string;
    speed: number;
  };
  memory: {
    total: number;
    free: number;
    used: number;
    percentage: number;
  };
  uptime: number;
  platform: string;
  hostname: string;
}

export interface VoiceCommand {
  command: string;
  type?: 'voice' | 'text';
}

export interface CommandResult {
  success: boolean;
  command?: string;
  response: string;
  action?: string;
  parameters?: any;
  systemResult?: any;
  error?: string;
}

export interface SocketEvents {
  'voice-command': VoiceCommand;
  'text-command': VoiceCommand;
  'command-result': CommandResult;
  'device-status': void;
  'device-status-update': SystemStatus;
  connect: void;
  disconnect: string;
}

export interface AppSettings {
  voiceEnabled: boolean;
  autoListen: boolean;
  notifications: boolean;
  darkTheme: boolean;
  language: string;
  voiceSpeed: number;
  serverUrl: string;
  autoStart?: boolean;
  minimizeToTray?: boolean;
  soundEffects?: boolean;
}

export interface MobileSettings {
  voiceEnabled: boolean;
  autoListen: boolean;
  notifications: boolean;
  vibration: boolean;
  serverUrl: string;
  language: string;
  voiceSpeed: number;
  autoConnect: boolean;
  keepScreenOn: boolean;
}

export interface SystemAction {
  action: string;
  parameters?: {
    [key: string]: any;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}
