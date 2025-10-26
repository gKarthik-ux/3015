const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  
  showMessageBox: (options) => ipcRenderer.invoke('show-message-box', options),
  showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
  showOpenDialog: (options) => ipcRenderer.invoke('show-open-dialog', options),

  // Platform info
  platform: process.platform,
  
  // Node.js info
  node: process.versions.node,
  chrome: process.versions.chrome,
  electron: process.versions.electron
});

// Expose a limited API for voice functionality
contextBridge.exposeInMainWorld('voiceAPI', {
  startListening: () => {
    // This would integrate with speech recognition
    console.log('Starting voice recognition...');
  },
  
  stopListening: () => {
    console.log('Stopping voice recognition...');
  },
  
  speak: (text) => {
    // This would integrate with text-to-speech
    console.log('Speaking:', text);
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      speechSynthesis.speak(utterance);
    }
  }
});
