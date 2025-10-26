#!/bin/bash

# Jarvis Assistant Build Script
# This script builds all components of the Jarvis Assistant

set -e

echo "🤖 Building Jarvis Assistant..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    print_error "Node.js version 16 or higher is required. Current version: $(node -v)"
    exit 1
fi

print_success "Node.js $(node -v) detected"

# Create build directory
BUILD_DIR="dist"
if [ -d "$BUILD_DIR" ]; then
    print_status "Cleaning existing build directory..."
    rm -rf "$BUILD_DIR"
fi
mkdir -p "$BUILD_DIR"

# Build Backend
print_status "Building backend..."
cd backend

if [ ! -d "node_modules" ]; then
    print_status "Installing backend dependencies..."
    npm install
fi

print_status "Creating backend build..."
npm run build 2>/dev/null || echo "Backend build script not found, copying files..."

# Copy backend files
mkdir -p "../$BUILD_DIR/backend"
cp -r src package.json "../$BUILD_DIR/backend/"
if [ -f ".env" ]; then
    cp .env "../$BUILD_DIR/backend/"
fi

cd ..
print_success "Backend build completed"

# Build Desktop App
print_status "Building desktop application..."
cd desktop

if [ ! -d "node_modules" ]; then
    print_status "Installing desktop dependencies..."
    npm install
fi

print_status "Building React app..."
npm run build

print_status "Building Electron app..."
npm run dist

# Copy desktop build
mkdir -p "../$BUILD_DIR/desktop"
cp -r build dist package.json "../$BUILD_DIR/desktop/"

cd ..
print_success "Desktop build completed"

# Build Mobile App (for Expo)
print_status "Building mobile application..."
cd mobile

if [ ! -d "node_modules" ]; then
    print_status "Installing mobile dependencies..."
    npm install
fi

# Check if Expo CLI is installed
if ! command -v expo &> /dev/null; then
    print_warning "Expo CLI not found. Installing globally..."
    npm install -g @expo/cli
fi

print_status "Preparing mobile app for build..."
# Note: Actual mobile builds require Expo build service or EAS Build
expo export --output-dir="../$BUILD_DIR/mobile-web"

cd ..
print_success "Mobile build prepared"

# Create deployment package
print_status "Creating deployment package..."

# Create package.json for the build
cat > "$BUILD_DIR/package.json" << EOF
{
  "name": "jarvis-assistant-build",
  "version": "1.0.0",
  "description": "Jarvis Assistant - Built for deployment",
  "scripts": {
    "start": "cd backend && node src/server.js",
    "install-backend": "cd backend && npm install --production",
    "desktop": "cd desktop && npm start",
    "postinstall": "npm run install-backend"
  },
  "engines": {
    "node": ">=16.0.0"
  }
}
EOF

# Create README for the build
cat > "$BUILD_DIR/README.md" << EOF
# Jarvis Assistant - Deployment Build

This is a production build of the Jarvis Assistant application.

## Quick Start

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

2. Start the backend server:
   \`\`\`bash
   npm start
   \`\`\`

3. Launch the desktop app:
   \`\`\`bash
   npm run desktop
   \`\`\`

## Mobile App

The mobile app requires Expo Go app or a custom build:
- For development: Use Expo Go and scan the QR code
- For production: Build APK/IPA using Expo build service

## Configuration

1. Copy \`.env.example\` to \`.env\` in the backend folder
2. Configure your environment variables
3. Ensure firewall allows connections on port 3001

## Requirements

- Node.js 16+
- For desktop: Electron compatible OS
- For mobile: iOS/Android device or emulator

For detailed setup instructions, see the main repository documentation.
EOF

# Create installation script
cat > "$BUILD_DIR/install.sh" << 'EOF'
#!/bin/bash
echo "Installing Jarvis Assistant dependencies..."

# Install backend dependencies
cd backend
npm install --production
cd ..

echo "Installation complete!"
echo "Run 'npm start' to start the backend server"
echo "Run 'npm run desktop' to launch the desktop application"
EOF

chmod +x "$BUILD_DIR/install.sh"

# Create Windows batch file
cat > "$BUILD_DIR/install.bat" << 'EOF'
@echo off
echo Installing Jarvis Assistant dependencies...

cd backend
npm install --production
cd ..

echo Installation complete!
echo Run 'npm start' to start the backend server
echo Run 'npm run desktop' to launch the desktop application
pause
EOF

# Calculate build size
BUILD_SIZE=$(du -sh "$BUILD_DIR" | cut -f1)

print_success "Build completed successfully!"
echo ""
echo "📦 Build Summary:"
echo "   Location: ./$BUILD_DIR"
echo "   Size: $BUILD_SIZE"
echo ""
echo "🚀 Deployment Instructions:"
echo "   1. Copy the '$BUILD_DIR' folder to your target machine"
echo "   2. Run './install.sh' (Linux/Mac) or 'install.bat' (Windows)"
echo "   3. Start with 'npm start'"
echo ""
echo "📱 Mobile App:"
echo "   - Web export available in '$BUILD_DIR/mobile-web'"
echo "   - For native apps, use 'expo build:ios' or 'expo build:android'"
echo ""
print_success "Jarvis Assistant build process complete! 🎉"
