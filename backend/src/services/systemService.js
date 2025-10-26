const os = require('os');
const { exec, spawn } = require('child_process');
const fs = require('fs').promises;
const path = require('path');

class SystemService {
  constructor() {
    this.platform = os.platform();
    this.supportedActions = [
      'open_application',
      'close_application',
      'get_system_info',
      'control_volume',
      'take_screenshot',
      'list_files',
      'create_file',
      'delete_file',
      'send_notification',
      'get_running_processes',
      'shutdown',
      'restart',
      'sleep'
    ];
  }

  async executeAction(action, parameters = {}) {
    console.log(`Executing action: ${action}`, parameters);

    try {
      switch (action) {
        case 'open_application':
          return await this.openApplication(parameters.app);
        
        case 'close_application':
          return await this.closeApplication(parameters.app);
        
        case 'get_system_info':
          return this.getSystemInfo();
        
        case 'control_volume':
          return await this.controlVolume(parameters.action, parameters.level);
        
        case 'take_screenshot':
          return await this.takeScreenshot(parameters.path);
        
        case 'list_files':
          return await this.listFiles(parameters.directory);
        
        case 'create_file':
          return await this.createFile(parameters.path, parameters.content);
        
        case 'delete_file':
          return await this.deleteFile(parameters.path);
        
        case 'send_notification':
          return await this.sendNotification(parameters.title, parameters.message);
        
        case 'get_running_processes':
          return await this.getRunningProcesses();
        
        case 'shutdown':
          return await this.shutdown();
        
        case 'restart':
          return await this.restart();
        
        case 'sleep':
          return await this.sleep();
        
        default:
          throw new Error(`Unsupported action: ${action}`);
      }
    } catch (error) {
      console.error(`Error executing action ${action}:`, error);
      throw error;
    }
  }

  async openApplication(appName) {
    return new Promise((resolve, reject) => {
      let command;
      
      switch (this.platform) {
        case 'win32':
          command = `start "" "${appName}"`;
          break;
        case 'darwin':
          command = `open -a "${appName}"`;
          break;
        case 'linux':
          command = `${appName.toLowerCase()}`;
          break;
        default:
          reject(new Error(`Unsupported platform: ${this.platform}`));
          return;
      }

      exec(command, (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`Failed to open ${appName}: ${error.message}`));
        } else {
          resolve({ success: true, message: `Opened ${appName}` });
        }
      });
    });
  }

  async closeApplication(appName) {
    return new Promise((resolve, reject) => {
      let command;
      
      switch (this.platform) {
        case 'win32':
          command = `taskkill /f /im "${appName}.exe"`;
          break;
        case 'darwin':
          command = `killall "${appName}"`;
          break;
        case 'linux':
          command = `pkill -f "${appName}"`;
          break;
        default:
          reject(new Error(`Unsupported platform: ${this.platform}`));
          return;
      }

      exec(command, (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`Failed to close ${appName}: ${error.message}`));
        } else {
          resolve({ success: true, message: `Closed ${appName}` });
        }
      });
    });
  }

  getSystemInfo() {
    return {
      platform: this.platform,
      architecture: os.arch(),
      cpus: os.cpus().length,
      totalMemory: Math.round(os.totalmem() / 1024 / 1024 / 1024) + ' GB',
      freeMemory: Math.round(os.freemem() / 1024 / 1024 / 1024) + ' GB',
      uptime: Math.round(os.uptime() / 3600) + ' hours',
      hostname: os.hostname(),
      username: os.userInfo().username,
      homeDirectory: os.homedir()
    };
  }

  getSystemStatus() {
    const cpus = os.cpus();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    
    return {
      cpu: {
        count: cpus.length,
        model: cpus[0].model,
        speed: cpus[0].speed
      },
      memory: {
        total: totalMem,
        free: freeMem,
        used: totalMem - freeMem,
        percentage: Math.round(((totalMem - freeMem) / totalMem) * 100)
      },
      uptime: os.uptime(),
      platform: this.platform,
      hostname: os.hostname()
    };
  }

  async controlVolume(action, level) {
    return new Promise((resolve, reject) => {
      let command;

      switch (this.platform) {
        case 'win32':
          if (action === 'set') {
            command = `powershell -Command "& {Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('{VOLUMESET}')}"`;
          } else if (action === 'up') {
            command = `powershell -Command "& {Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('{VOLUMEUP}')}"`;
          } else if (action === 'down') {
            command = `powershell -Command "& {Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('{VOLUMEDOWN}')}"`;
          }
          break;
        case 'darwin':
          if (action === 'set') {
            command = `osascript -e "set volume output volume ${level}"`;
          } else if (action === 'up') {
            command = `osascript -e "set volume output volume (output volume of (get volume settings) + 10)"`;
          } else if (action === 'down') {
            command = `osascript -e "set volume output volume (output volume of (get volume settings) - 10)"`;
          }
          break;
        case 'linux':
          if (action === 'set') {
            command = `amixer set Master ${level}%`;
          } else if (action === 'up') {
            command = `amixer set Master 5%+`;
          } else if (action === 'down') {
            command = `amixer set Master 5%-`;
          }
          break;
        default:
          reject(new Error(`Volume control not supported on ${this.platform}`));
          return;
      }

      exec(command, (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`Failed to control volume: ${error.message}`));
        } else {
          resolve({ success: true, message: `Volume ${action} executed` });
        }
      });
    });
  }

  async listFiles(directory = '.') {
    try {
      const files = await fs.readdir(directory);
      const fileDetails = await Promise.all(
        files.map(async (file) => {
          const filePath = path.join(directory, file);
          const stats = await fs.stat(filePath);
          return {
            name: file,
            path: filePath,
            isDirectory: stats.isDirectory(),
            size: stats.size,
            modified: stats.mtime
          };
        })
      );
      return { success: true, files: fileDetails };
    } catch (error) {
      throw new Error(`Failed to list files: ${error.message}`);
    }
  }

  async createFile(filePath, content = '') {
    try {
      await fs.writeFile(filePath, content);
      return { success: true, message: `Created file: ${filePath}` };
    } catch (error) {
      throw new Error(`Failed to create file: ${error.message}`);
    }
  }

  async deleteFile(filePath) {
    try {
      await fs.unlink(filePath);
      return { success: true, message: `Deleted file: ${filePath}` };
    } catch (error) {
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  async sendNotification(title, message) {
    return new Promise((resolve, reject) => {
      let command;

      switch (this.platform) {
        case 'win32':
          command = `powershell -Command "& {Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.MessageBox]::Show('${message}', '${title}')}"`;
          break;
        case 'darwin':
          command = `osascript -e 'display notification "${message}" with title "${title}"'`;
          break;
        case 'linux':
          command = `notify-send "${title}" "${message}"`;
          break;
        default:
          reject(new Error(`Notifications not supported on ${this.platform}`));
          return;
      }

      exec(command, (error) => {
        if (error) {
          reject(new Error(`Failed to send notification: ${error.message}`));
        } else {
          resolve({ success: true, message: 'Notification sent' });
        }
      });
    });
  }

  async getRunningProcesses() {
    return new Promise((resolve, reject) => {
      let command;

      switch (this.platform) {
        case 'win32':
          command = 'tasklist /fo csv';
          break;
        case 'darwin':
        case 'linux':
          command = 'ps aux';
          break;
        default:
          reject(new Error(`Process listing not supported on ${this.platform}`));
          return;
      }

      exec(command, (error, stdout) => {
        if (error) {
          reject(new Error(`Failed to get processes: ${error.message}`));
        } else {
          const processes = stdout.split('\n').slice(1, 21); // Get first 20 processes
          resolve({ success: true, processes });
        }
      });
    });
  }

  async shutdown() {
    return new Promise((resolve, reject) => {
      let command;

      switch (this.platform) {
        case 'win32':
          command = 'shutdown /s /t 60';
          break;
        case 'darwin':
          command = 'sudo shutdown -h +1';
          break;
        case 'linux':
          command = 'sudo shutdown -h +1';
          break;
        default:
          reject(new Error(`Shutdown not supported on ${this.platform}`));
          return;
      }

      resolve({ success: true, message: 'System will shutdown in 1 minute' });
    });
  }

  async restart() {
    return new Promise((resolve, reject) => {
      let command;

      switch (this.platform) {
        case 'win32':
          command = 'shutdown /r /t 60';
          break;
        case 'darwin':
          command = 'sudo shutdown -r +1';
          break;
        case 'linux':
          command = 'sudo reboot';
          break;
        default:
          reject(new Error(`Restart not supported on ${this.platform}`));
          return;
      }

      resolve({ success: true, message: 'System will restart in 1 minute' });
    });
  }

  async sleep() {
    return new Promise((resolve, reject) => {
      let command;

      switch (this.platform) {
        case 'win32':
          command = 'rundll32.exe powrprof.dll,SetSuspendState 0,1,0';
          break;
        case 'darwin':
          command = 'pmset sleepnow';
          break;
        case 'linux':
          command = 'systemctl suspend';
          break;
        default:
          reject(new Error(`Sleep not supported on ${this.platform}`));
          return;
      }

      resolve({ success: true, message: 'System going to sleep' });
    });
  }
}

module.exports = new SystemService();
