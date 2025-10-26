import React from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';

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
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
`;

const Title = styled.h3`
  color: ${props => props.theme.colors.text.primary};
  margin: 0;
  font-size: 16px;
  font-weight: 600;
`;

const CommandList = styled.div`
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const CommandItem = styled(motion.div)`
  padding: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border-left: 3px solid ${props => 
    props.success ? props.theme.colors.status.success : props.theme.colors.status.error
  };
`;

const CommandHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
`;

const CommandText = styled.div`
  color: ${props => props.theme.colors.text.primary};
  font-weight: 500;
  font-size: 14px;
  flex: 1;
`;

const Timestamp = styled.div`
  color: ${props => props.theme.colors.text.muted};
  font-size: 12px;
  white-space: nowrap;
  margin-left: 12px;
`;

const Response = styled.div`
  color: ${props => props.theme.colors.text.secondary};
  font-size: 13px;
  line-height: 1.4;
  margin-bottom: ${props => props.hasResult ? '8px' : '0'};
`;

const SystemResult = styled.div`
  background: rgba(0, 0, 0, 0.2);
  padding: 8px;
  border-radius: 4px;
  font-size: 12px;
  color: ${props => props.theme.colors.text.secondary};
  font-family: monospace;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: ${props => props.theme.colors.text.muted};
  text-align: center;
  gap: 8px;
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  opacity: 0.5;
`;

const EmptyText = styled.div`
  font-size: 14px;
`;

const CommandHistory = ({ commands = [] }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatSystemResult = (result) => {
    if (!result) return null;
    
    if (typeof result === 'object') {
      return JSON.stringify(result, null, 2);
    }
    
    return result.toString();
  };

  if (commands.length === 0) {
    return (
      <Container>
        <Header>
          <Title>Command History</Title>
        </Header>
        <EmptyState>
          <EmptyIcon>💬</EmptyIcon>
          <EmptyText>No commands yet</EmptyText>
          <EmptyText style={{ fontSize: '12px', opacity: 0.7 }}>
            Your command history will appear here
          </EmptyText>
        </EmptyState>
      </Container>
    );
  }

  // Show most recent commands first
  const sortedCommands = [...commands].reverse();

  return (
    <Container>
      <Header>
        <Title>Command History ({commands.length})</Title>
      </Header>
      
      <CommandList>
        <AnimatePresence initial={false}>
          {sortedCommands.map((command) => (
            <CommandItem
              key={command.id}
              success={command.success}
              initial={{ opacity: 0, x: -20, height: 0 }}
              animate={{ opacity: 1, x: 0, height: 'auto' }}
              exit={{ opacity: 0, x: 20, height: 0 }}
              transition={{ duration: 0.3 }}
              layout
            >
              <CommandHeader>
                <CommandText>
                  {command.command}
                </CommandText>
                <Timestamp>
                  {formatTime(command.timestamp)}
                </Timestamp>
              </CommandHeader>
              
              {command.response && (
                <Response hasResult={!!command.systemResult}>
                  {command.response}
                </Response>
              )}
              
              {command.systemResult && (
                <SystemResult>
                  {formatSystemResult(command.systemResult)}
                </SystemResult>
              )}
            </CommandItem>
          ))}
        </AnimatePresence>
      </CommandList>
    </Container>
  );
};

export default CommandHistory;
