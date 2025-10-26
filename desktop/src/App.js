import React, { useState, useEffect } from 'react';
import styled, { ThemeProvider } from 'styled-components';
import VoiceInterface from './components/VoiceInterface';
import SystemMonitor from './components/SystemMonitor';
import CommandHistory from './components/CommandHistory';
import Settings from './components/Settings';
import { SocketService } from './services/SocketService';
import { theme } from './utils/theme';

const AppContainer = styled.div`
  height: 100vh;
  width: 100vw;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%);
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: radial-gradient(circle at 20% 50%, rgba(0, 162, 255, 0.1) 0%, transparent 50%),
                radial-gradient(circle at 80% 20%, rgba(255, 0, 162, 0.1) 0%, transparent 50%),
                radial-gradient(circle at 40% 80%, rgba(162, 255, 0, 0.1) 0%, transparent 50%);
    pointer-events: none;
  }
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 10;
`;

const Logo = styled.div`
  font-size: 24px;
  font-weight: bold;
  color: #00a2ff;
  text-shadow: 0 0 10px rgba(0, 162, 255, 0.5);
`;

const StatusIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.connected ? '#4ade80' : '#ef4444'};
  font-size: 14px;
`;

const MainContent = styled.main`
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 300px;
  grid-template-rows: 1fr 200px;
  gap: 16px;
  padding: 16px;
  z-index: 1;
`;

const VoiceSection = styled.section`
  grid-column: 1;
  grid-row: 1;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const MonitorSection = styled.section`
  grid-column: 2;
  grid-row: 1 / 3;
`;

const HistorySection = styled.section`
  grid-column: 1;
  grid-row: 2;
`;

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [commandHistory, setCommandHistory] = useState([]);
  const [systemStatus, setSystemStatus] = useState(null);
  const [currentView, setCurrentView] = useState('main');

  useEffect(() => {
    // Initialize socket connection
    SocketService.connect();
    
    // Set up event listeners
    SocketService.on('connect', () => {
      console.log('Connected to Jarvis backend');
      setIsConnected(true);
    });

    SocketService.on('disconnect', () => {
      console.log('Disconnected from backend');
      setIsConnected(false);
    });

    SocketService.on('command-result', (result) => {
      setCommandHistory(prev => [
        ...prev.slice(-19), // Keep last 19 items
        {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          command: result.command || 'Voice command',
          response: result.response,
          success: result.success,
          systemResult: result.systemResult
        }
      ]);
    });

    SocketService.on('device-status-update', (status) => {
      setSystemStatus(status);
    });

    // Request initial system status
    SocketService.emit('device-status');

    return () => {
      SocketService.disconnect();
    };
  }, []);

  const handleVoiceCommand = (command) => {
    if (!isConnected) {
      console.error('Not connected to backend');
      return;
    }

    SocketService.emit('voice-command', { command });
  };

  const handleTextCommand = (command) => {
    if (!isConnected) {
      console.error('Not connected to backend');
      return;
    }

    SocketService.emit('text-command', { command });
  };

  if (currentView === 'settings') {
    return (
      <ThemeProvider theme={theme}>
        <AppContainer>
          <Settings onBack={() => setCurrentView('main')} />
        </AppContainer>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <AppContainer>
        <Header>
          <Logo>J.A.R.V.I.S</Logo>
          <StatusIndicator connected={isConnected}>
            <div 
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: 'currentColor',
                animation: isConnected ? 'pulse 2s infinite' : 'none'
              }} 
            />
            {isConnected ? 'Connected' : 'Disconnected'}
          </StatusIndicator>
        </Header>

        <MainContent>
          <VoiceSection>
            <VoiceInterface
              isListening={isListening}
              onStartListening={() => setIsListening(true)}
              onStopListening={() => setIsListening(false)}
              onVoiceCommand={handleVoiceCommand}
              onTextCommand={handleTextCommand}
              isConnected={isConnected}
            />
          </VoiceSection>

          <MonitorSection>
            <SystemMonitor 
              systemStatus={systemStatus}
              onOpenSettings={() => setCurrentView('settings')}
            />
          </MonitorSection>

          <HistorySection>
            <CommandHistory commands={commandHistory} />
          </HistorySection>
        </MainContent>
      </AppContainer>
    </ThemeProvider>
  );
}

export default App;
