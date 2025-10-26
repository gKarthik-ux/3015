# Installation Guide

## Prerequisites

Before you begin, ensure you have the following installed:

### For Backend Development
- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **Python** 3.8+ (for voice processing libraries)
- **Git** - [Download here](https://git-scm.com/)

### For Desktop Development
- All backend prerequisites
- **Electron** will be installed via npm

### For Mobile Development
- All backend prerequisites
- **React Native CLI** - `npm install -g react-native-cli`
- **Expo CLI** - `npm install -g @expo/cli`

#### iOS Development (macOS only)
- **Xcode** (latest version from App Store)
- **iOS Simulator** (included with Xcode)
- **CocoaPods** - `sudo gem install cocoapods`

#### Android Development
- **Android Studio** - [Download here](https://developer.android.com/studio)
- **Java Development Kit (JDK)** 11 or higher
- **Android SDK** (installed via Android Studio)
- Set up environment variables:
  ```bash
  export ANDROID_HOME=$HOME/Android/Sdk
  export PATH=$PATH:$ANDROID_HOME/emulator
  export PATH=$PATH:$ANDROID_HOME/tools
  export PATH=$PATH:$ANDROID_HOME/tools/bin
  export PATH=$PATH:$ANDROID_HOME/platform-tools
  ```

## Installation Steps

### 1. Clone and Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd jarvis-assistant

# Install root dependencies
npm install

# Install all project dependencies
npm run install-all
```

### 2. Backend Setup

```bash
cd backend

# Install Python dependencies (optional, for advanced voice features)
pip install SpeechRecognition pyttsx3 pyaudio

# Create environment file
cp .env.example .env

# Edit .env file with your configuration
# Set PORT, JWT_SECRET, etc.

# Start the backend server
npm run dev
```

The backend server will start on `http://localhost:3001`

### 3. Desktop App Setup

```bash
cd desktop

# Start development mode
npm run electron-dev
```

This will:
1. Start the React development server
2. Launch the Electron app
3. Enable hot reloading

### 4. Mobile App Setup

```bash
cd mobile

# Start Expo development server
npm start
```

Then:
- For iOS: Press `i` or scan QR code with Expo Go app
- For Android: Press `a` or scan QR code with Expo Go app

#### Building for Production

**iOS (macOS only):**
```bash
expo build:ios
```

**Android:**
```bash
expo build:android
```

## Configuration

### Backend Configuration

Edit `backend/.env`:
```env
NODE_ENV=development
PORT=3001
JWT_SECRET=your-secret-key
CORS_ORIGIN=http://localhost:3000,http://localhost:3002
```

### Desktop Configuration

The desktop app will automatically connect to `http://localhost:3001`. You can change this in the settings within the app.

### Mobile Configuration

Update the server URL in the mobile app settings to match your backend server. If testing on a physical device, use your computer's IP address:
```
http://YOUR_COMPUTER_IP:3001
```

To find your IP address:
- **Windows**: `ipconfig`
- **macOS/Linux**: `ifconfig`

## Troubleshooting

### Common Issues

**Backend not starting:**
- Check if port 3001 is available
- Ensure Node.js version is 16+
- Check for missing dependencies

**Desktop app not connecting:**
- Ensure backend is running
- Check firewall settings
- Verify server URL in app settings

**Mobile app not connecting:**
- Use computer's IP address, not localhost
- Ensure both devices are on same network
- Check firewall settings on computer

**Voice recognition not working:**
- Grant microphone permissions
- Check browser/system microphone settings
- For desktop: ensure WebRTC is supported

### Platform-Specific Issues

**Windows:**
- May need to install Windows Build Tools: `npm install -g windows-build-tools`
- Enable Developer Mode in Windows Settings

**macOS:**
- May need to install Xcode Command Line Tools: `xcode-select --install`
- Grant microphone permissions in System Preferences

**Linux:**
- Install additional audio libraries: `sudo apt-get install libasound2-dev`
- May need to configure PulseAudio

## Development Tips

1. **Hot Reloading**: Changes in the React code will automatically refresh the desktop app
2. **DevTools**: Press F12 in the desktop app to open developer tools
3. **Mobile Debugging**: Use React Native Debugger or browser DevTools
4. **Backend Changes**: Restart the backend server when modifying server code

## Next Steps

After installation:
1. Test voice commands in the desktop app
2. Try controlling PC from mobile app
3. Customize commands in `backend/src/services/voiceService.js`
4. Add new system actions in `backend/src/services/systemService.js`

## Support

If you encounter issues:
1. Check the console logs for error messages
2. Ensure all prerequisites are installed correctly
3. Verify network connectivity between devices
4. Review the troubleshooting section above
