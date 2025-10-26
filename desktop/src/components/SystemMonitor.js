import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const Container = styled.div`
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
`;

const Header = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
`;

const Title = styled.h3`
  color: ${props => props.theme.colors.text.primary};
  margin: 0;
  font-size: 18px;
  font-weight: 600;
`;

const SettingsButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.text.secondary};
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: ${props => props.theme.colors.text.primary};
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
`;

const StatCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.05);
  padding: 12px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
`;

const StatLabel = styled.div`
  color: ${props => props.theme.colors.text.secondary};
  font-size: 12px;
  margin-bottom: 4px;
`;

const StatValue = styled.div`
  color: ${props => props.theme.colors.text.primary};
  font-size: 18px;
  font-weight: bold;
`;

const ProgressSection = styled.div`
  margin-bottom: 16px;
`;

const ProgressLabel = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  color: ${props => props.theme.colors.text.secondary};
  font-size: 14px;
`;

const ProgressBar = styled.div`
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
`;

const ProgressFill = styled(motion.div)`
  height: 100%;
  background: linear-gradient(90deg, 
    ${props => props.color || props.theme.colors.primary} 0%, 
    ${props => props.color || props.theme.colors.secondary} 100%
  );
  border-radius: 4px;
`;

const SystemInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const InfoItem = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 6px;
  font-size: 14px;
`;

const InfoLabel = styled.span`
  color: ${props => props.theme.colors.text.secondary};
`;

const InfoValue = styled.span`
  color: ${props => props.theme.colors.text.primary};
  font-weight: 500;
`;

const StatusDot = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => {
    switch (props.status) {
      case 'good': return props.theme.colors.status.success;
      case 'warning': return props.theme.colors.status.warning;
      case 'error': return props.theme.colors.status.error;
      default: return props.theme.colors.text.muted;
    }
  }};
  margin-right: 8px;
`;

const SystemMonitor = ({ systemStatus, onOpenSettings }) => {
  const formatBytes = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatUptime = (seconds) => {
    if (!seconds) return '0h';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const getMemoryStatus = (percentage) => {
    if (percentage > 80) return 'error';
    if (percentage > 60) return 'warning';
    return 'good';
  };

  if (!systemStatus) {
    return (
      <Container>
        <Header>
          <Title>System Monitor</Title>
          <SettingsButton onClick={onOpenSettings}>
            ⚙️
          </SettingsButton>
        </Header>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          flex: 1,
          color: '#666666'
        }}>
          Loading system status...
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <Title>System Monitor</Title>
        <SettingsButton onClick={onOpenSettings}>
          ⚙️
        </SettingsButton>
      </Header>

      <StatsGrid>
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatLabel>CPU Cores</StatLabel>
          <StatValue>{systemStatus.cpu?.count || 'N/A'}</StatValue>
        </StatCard>

        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <StatLabel>Platform</StatLabel>
          <StatValue>{systemStatus.platform || 'Unknown'}</StatValue>
        </StatCard>
      </StatsGrid>

      <ProgressSection>
        <ProgressLabel>
          <span style={{ display: 'flex', alignItems: 'center' }}>
            <StatusDot status={getMemoryStatus(systemStatus.memory?.percentage || 0)} />
            Memory Usage
          </span>
          <span>{systemStatus.memory?.percentage || 0}%</span>
        </ProgressLabel>
        <ProgressBar>
          <ProgressFill
            initial={{ width: 0 }}
            animate={{ width: `${systemStatus.memory?.percentage || 0}%` }}
            transition={{ duration: 1, delay: 0.3 }}
            color={
              getMemoryStatus(systemStatus.memory?.percentage || 0) === 'error' 
                ? '#ef4444' 
                : getMemoryStatus(systemStatus.memory?.percentage || 0) === 'warning'
                ? '#f59e0b'
                : '#4ade80'
            }
          />
        </ProgressBar>
      </ProgressSection>

      <SystemInfo>
        <InfoItem>
          <InfoLabel>Total Memory</InfoLabel>
          <InfoValue>{formatBytes(systemStatus.memory?.total)}</InfoValue>
        </InfoItem>
        
        <InfoItem>
          <InfoLabel>Available Memory</InfoLabel>
          <InfoValue>{formatBytes(systemStatus.memory?.free)}</InfoValue>
        </InfoItem>

        <InfoItem>
          <InfoLabel>System Uptime</InfoLabel>
          <InfoValue>{formatUptime(systemStatus.uptime)}</InfoValue>
        </InfoItem>

        <InfoItem>
          <InfoLabel>Hostname</InfoLabel>
          <InfoValue>{systemStatus.hostname || 'Unknown'}</InfoValue>
        </InfoItem>

        {systemStatus.cpu?.model && (
          <InfoItem>
            <InfoLabel>CPU</InfoLabel>
            <InfoValue>
              {systemStatus.cpu.model.split(' ').slice(0, 3).join(' ')}
            </InfoValue>
          </InfoItem>
        )}
      </SystemInfo>
    </Container>
  );
};

export default SystemMonitor;
