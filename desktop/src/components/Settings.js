import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const Container = styled.div`
  padding: 24px;
  height: 100vh;
  background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%);
  color: white;
  overflow-y: auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
`;

const Title = styled.h1`
  color: ${props => props.theme.colors.text.primary};
  margin: 0;
  font-size: 28px;
  font-weight: 700;
`;

const BackButton = styled(motion.button)`
  padding: 12px 20px;
  border-radius: 8px;
  border: none;
  background: ${props => props.theme.colors.primary};
  color: white;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: ${props => props.theme.colors.secondary};
  }
`;

const SettingsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
`;

const SettingCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 24px;
`;

const CardTitle = styled.h3`
  color: ${props => props.theme.colors.text.primary};
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
`;

const CardDescription = styled.p`
  color: ${props => props.theme.colors.text.secondary};
  margin: 0 0 20px 0;
  font-size: 14px;
  line-height: 1.5;
`;

const SettingItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);

  &:last-child {
    border-bottom: none;
  }
`;

const SettingLabel = styled.div`
  color: ${props => props.theme.colors.text.primary};
  font-weight: 500;
`;

const Toggle = styled(motion.button)`
  width: 50px;
  height: 28px;
  border-radius: 14px;
  border: none;
  background: ${props => props.active ? props.theme.colors.primary : 'rgba(255, 255, 255, 0.2)'};
  cursor: pointer;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: white;
    top: 4px;
    left: ${props => props.active ? '26px' : '4px'};
    transition: left 0.2s ease;
  }
`;

const Select = styled.select`
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  font-size: 14px;

  option {
    background: #1a1a2e;
    color: white;
  }
`;

const Input = styled.input`
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: white;
  font-size: 14px;

  &::placeholder {
    color: rgba(255, 255, 255, 0.5);
  }
`;

const ActionButton = styled(motion.button)`
  padding: 10px 16px;
  border-radius: 6px;
  border: none;
  background: ${props => props.variant === 'danger' ? props.theme.colors.status.error : props.theme.colors.primary};
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    opacity: 0.9;
  }
`;

const InfoSection = styled.div`
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  padding: 20px;
  margin-top: 24px;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
`;

const InfoItem = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
`;

const InfoLabel = styled.span`
  color: ${props => props.theme.colors.text.secondary};
`;

const InfoValue = styled.span`
  color: ${props => props.theme.colors.text.primary};
  font-weight: 500;
`;

const Settings = ({ onBack }) => {
  const [settings, setSettings] = useState({
    voiceEnabled: true,
    autoListen: false,
    notifications: true,
    darkTheme: true,
    language: 'en-US',
    voiceSpeed: '1',
    serverUrl: 'http://localhost:3001',
    autoStart: false,
    minimizeToTray: true,
    soundEffects: true
  });

  const handleToggle = (key) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleInputChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSaveSettings = () => {
    // Save settings to local storage or send to backend
    localStorage.setItem('jarvis-settings', JSON.stringify(settings));
    console.log('Settings saved:', settings);
  };

  const handleResetSettings = () => {
    setSettings({
      voiceEnabled: true,
      autoListen: false,
      notifications: true,
      darkTheme: true,
      language: 'en-US',
      voiceSpeed: '1',
      serverUrl: 'http://localhost:3001',
      autoStart: false,
      minimizeToTray: true,
      soundEffects: true
    });
  };

  return (
    <Container>
      <Header>
        <Title>Settings</Title>
        <BackButton
          onClick={onBack}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          ← Back
        </BackButton>
      </Header>

      <SettingsGrid>
        <SettingCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <CardTitle>Voice Settings</CardTitle>
          <CardDescription>
            Configure voice recognition and text-to-speech options
          </CardDescription>

          <SettingItem>
            <SettingLabel>Enable Voice Recognition</SettingLabel>
            <Toggle
              active={settings.voiceEnabled}
              onClick={() => handleToggle('voiceEnabled')}
            />
          </SettingItem>

          <SettingItem>
            <SettingLabel>Auto-Listen Mode</SettingLabel>
            <Toggle
              active={settings.autoListen}
              onClick={() => handleToggle('autoListen')}
            />
          </SettingItem>

          <SettingItem>
            <SettingLabel>Language</SettingLabel>
            <Select
              value={settings.language}
              onChange={(e) => handleInputChange('language', e.target.value)}
            >
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="es-ES">Spanish</option>
              <option value="fr-FR">French</option>
              <option value="de-DE">German</option>
            </Select>
          </SettingItem>

          <SettingItem>
            <SettingLabel>Voice Speed</SettingLabel>
            <Select
              value={settings.voiceSpeed}
              onChange={(e) => handleInputChange('voiceSpeed', e.target.value)}
            >
              <option value="0.5">Slow</option>
              <option value="1">Normal</option>
              <option value="1.5">Fast</option>
              <option value="2">Very Fast</option>
            </Select>
          </SettingItem>
        </SettingCard>

        <SettingCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <CardTitle>Application Settings</CardTitle>
          <CardDescription>
            General application behavior and appearance
          </CardDescription>

          <SettingItem>
            <SettingLabel>Dark Theme</SettingLabel>
            <Toggle
              active={settings.darkTheme}
              onClick={() => handleToggle('darkTheme')}
            />
          </SettingItem>

          <SettingItem>
            <SettingLabel>Enable Notifications</SettingLabel>
            <Toggle
              active={settings.notifications}
              onClick={() => handleToggle('notifications')}
            />
          </SettingItem>

          <SettingItem>
            <SettingLabel>Sound Effects</SettingLabel>
            <Toggle
              active={settings.soundEffects}
              onClick={() => handleToggle('soundEffects')}
            />
          </SettingItem>

          <SettingItem>
            <SettingLabel>Start with System</SettingLabel>
            <Toggle
              active={settings.autoStart}
              onClick={() => handleToggle('autoStart')}
            />
          </SettingItem>

          <SettingItem>
            <SettingLabel>Minimize to Tray</SettingLabel>
            <Toggle
              active={settings.minimizeToTray}
              onClick={() => handleToggle('minimizeToTray')}
            />
          </SettingItem>
        </SettingCard>

        <SettingCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <CardTitle>Connection Settings</CardTitle>
          <CardDescription>
            Configure connection to Jarvis backend server
          </CardDescription>

          <SettingItem>
            <SettingLabel>Server URL</SettingLabel>
            <Input
              type="url"
              value={settings.serverUrl}
              onChange={(e) => handleInputChange('serverUrl', e.target.value)}
              placeholder="http://localhost:3001"
            />
          </SettingItem>

          <SettingItem>
            <ActionButton
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => console.log('Testing connection...')}
            >
              Test Connection
            </ActionButton>
          </SettingItem>
        </SettingCard>

        <SettingCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <CardTitle>Actions</CardTitle>
          <CardDescription>
            Save your changes or reset to default values
          </CardDescription>

          <SettingItem>
            <ActionButton
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSaveSettings}
            >
              Save Settings
            </ActionButton>
          </SettingItem>

          <SettingItem>
            <ActionButton
              variant="danger"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleResetSettings}
            >
              Reset to Defaults
            </ActionButton>
          </SettingItem>
        </SettingCard>
      </SettingsGrid>

      <InfoSection>
        <CardTitle>System Information</CardTitle>
        <InfoGrid>
          <InfoItem>
            <InfoLabel>Version</InfoLabel>
            <InfoValue>1.0.0</InfoValue>
          </InfoItem>
          <InfoItem>
            <InfoLabel>Platform</InfoLabel>
            <InfoValue>{navigator.platform}</InfoValue>
          </InfoItem>
          <InfoItem>
            <InfoLabel>User Agent</InfoLabel>
            <InfoValue>{navigator.userAgent.split(' ')[0]}</InfoValue>
          </InfoItem>
          <InfoItem>
            <InfoLabel>Screen Resolution</InfoLabel>
            <InfoValue>{screen.width}x{screen.height}</InfoValue>
          </InfoItem>
        </InfoGrid>
      </InfoSection>
    </Container>
  );
};

export default Settings;
