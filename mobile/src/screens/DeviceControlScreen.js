import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Text,
  Divider,
  List,
  IconButton,
} from 'react-native-paper';
import { useSocket } from '../services/SocketService';
import { theme } from '../utils/theme';

const DeviceControlScreen = () => {
  const { isConnected, emit } = useSocket();
  const [isLoading, setIsLoading] = useState(false);

  const executeCommand = async (command, description) => {
    if (!isConnected) {
      Alert.alert('Not Connected', 'Please check your connection to the Jarvis server.');
      return;
    }

    setIsLoading(true);
    try {
      emit('text-command', { command });
      // Visual feedback
      Alert.alert('Command Sent', `${description} command has been sent to your PC.`);
    } finally {
      setTimeout(() => setIsLoading(false), 1000);
    }
  };

  const systemCommands = [
    {
      title: 'System Information',
      icon: 'information',
      command: 'system info',
      description: 'Get detailed system information'
    },
    {
      title: 'Running Processes',
      icon: 'format-list-bulleted',
      command: 'show processes',
      description: 'List currently running processes'
    },
    {
      title: 'Take Screenshot',
      icon: 'camera',
      command: 'take screenshot',
      description: 'Capture desktop screenshot'
    },
  ];

  const volumeCommands = [
    {
      title: 'Volume Up',
      icon: 'volume-high',
      command: 'volume up',
      description: 'Increase system volume'
    },
    {
      title: 'Volume Down',
      icon: 'volume-medium',
      command: 'volume down',
      description: 'Decrease system volume'
    },
    {
      title: 'Mute',
      icon: 'volume-off',
      command: 'set volume to 0',
      description: 'Mute system audio'
    },
  ];

  const applicationCommands = [
    {
      title: 'Calculator',
      icon: 'calculator',
      command: 'open calculator',
      description: 'Open calculator application'
    },
    {
      title: 'Notepad',
      icon: 'note-text',
      command: 'open notepad',
      description: 'Open text editor'
    },
    {
      title: 'File Explorer',
      icon: 'folder',
      command: 'open explorer',
      description: 'Open file manager'
    },
    {
      title: 'Task Manager',
      icon: 'monitor',
      command: 'open task manager',
      description: 'Open system task manager'
    },
  ];

  const powerCommands = [
    {
      title: 'Sleep',
      icon: 'sleep',
      command: 'sleep computer',
      description: 'Put computer to sleep',
      danger: false
    },
    {
      title: 'Shutdown',
      icon: 'power',
      command: 'shutdown computer',
      description: 'Shutdown the computer',
      danger: true
    },
    {
      title: 'Restart',
      icon: 'restart',
      command: 'restart computer',
      description: 'Restart the computer',
      danger: true
    },
  ];

  const executeWithConfirmation = (command, description, isDanger = false) => {
    if (isDanger) {
      Alert.alert(
        'Confirm Action',
        `Are you sure you want to ${description.toLowerCase()}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Confirm', 
            style: 'destructive',
            onPress: () => executeCommand(command, description)
          }
        ]
      );
    } else {
      executeCommand(command, description);
    }
  };

  const renderCommandSection = (title, commands, showConfirmation = false) => (
    <Card style={styles.section} key={title}>
      <Card.Content>
        <Title style={styles.sectionTitle}>{title}</Title>
        <Divider style={styles.divider} />
        {commands.map((cmd, index) => (
          <List.Item
            key={index}
            title={cmd.title}
            description={cmd.description}
            left={(props) => (
              <List.Icon 
                {...props} 
                icon={cmd.icon} 
                color={cmd.danger ? theme.colors.error : theme.colors.primary}
              />
            )}
            right={(props) => (
              <IconButton
                {...props}
                icon="play"
                size={20}
                disabled={!isConnected || isLoading}
                onPress={() => executeWithConfirmation(
                  cmd.command, 
                  cmd.description,
                  showConfirmation || cmd.danger
                )}
              />
            )}
            style={styles.listItem}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
          />
        ))}
      </Card.Content>
    </Card>
  );

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.headerCard}>
        <Card.Content>
          <Title style={styles.headerTitle}>PC Remote Control</Title>
          <Paragraph style={styles.headerDescription}>
            Control your PC remotely using these commands. Make sure your PC is connected and running the Jarvis backend.
          </Paragraph>
          
          <View style={styles.connectionStatus}>
            <View style={[
              styles.statusDot,
              { backgroundColor: isConnected ? theme.colors.success : theme.colors.error }
            ]} />
            <Text style={styles.statusText}>
              {isConnected ? 'Connected to PC' : 'PC Disconnected'}
            </Text>
          </View>
        </Card.Content>
      </Card>

      {renderCommandSection('System Information', systemCommands)}
      {renderCommandSection('Volume Control', volumeCommands)}
      {renderCommandSection('Applications', applicationCommands)}
      {renderCommandSection('Power Management', powerCommands, true)}

      <Card style={styles.section}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Custom Commands</Title>
          <Divider style={styles.divider} />
          <Paragraph style={styles.customDescription}>
            You can also use voice commands or the text input on the Voice tab to send custom commands to your PC.
          </Paragraph>
          
          <View style={styles.exampleCommands}>
            <Text style={styles.exampleTitle}>Example commands:</Text>
            <Text style={styles.exampleText}>• "List files in Documents"</Text>
            <Text style={styles.exampleText}>• "Create file test.txt"</Text>
            <Text style={styles.exampleText}>• "Send notification Hello World"</Text>
            <Text style={styles.exampleText}>• "Set volume to 50"</Text>
          </View>
        </Card.Content>
      </Card>

      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerCard: {
    margin: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  headerTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.sm,
  },
  headerDescription: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.sm,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.small,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: theme.spacing.sm,
  },
  statusText: {
    color: theme.colors.text,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
  },
  section: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  sectionTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    marginBottom: theme.spacing.sm,
  },
  divider: {
    backgroundColor: theme.colors.disabled,
    marginBottom: theme.spacing.sm,
  },
  listItem: {
    paddingVertical: theme.spacing.xs,
  },
  listTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
  },
  listDescription: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.sm,
  },
  customDescription: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.sm,
    lineHeight: 20,
    marginBottom: theme.spacing.md,
  },
  exampleCommands: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.small,
  },
  exampleTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    marginBottom: theme.spacing.sm,
  },
  exampleText: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.xs,
    marginBottom: theme.spacing.xs,
    fontFamily: 'monospace',
  },
  bottomSpacing: {
    height: theme.spacing.xl,
  },
});

export default DeviceControlScreen;
