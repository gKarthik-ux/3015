import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Text,
  Surface,
  Chip,
  ProgressBar,
} from 'react-native-paper';
import LinearGradient from 'react-native-linear-gradient';
import { useSocket } from '../services/SocketService';
import { theme } from '../utils/theme';

const HomeScreen = () => {
  const { isConnected, emit, on, off } = useSocket();
  const [systemStatus, setSystemStatus] = useState(null);
  const [recentCommands, setRecentCommands] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Set up socket event listeners
    const handleDeviceStatus = (status) => {
      setSystemStatus(status);
    };

    const handleCommandResult = (result) => {
      setRecentCommands(prev => [
        {
          id: Date.now(),
          command: result.command || 'Voice command',
          response: result.response,
          timestamp: new Date().toISOString(),
          success: result.success,
        },
        ...prev.slice(0, 4), // Keep only last 5 commands
      ]);
    };

    on('device-status-update', handleDeviceStatus);
    on('command-result', handleCommandResult);

    // Request initial status
    if (isConnected) {
      emit('device-status');
    }

    return () => {
      off('device-status-update', handleDeviceStatus);
      off('command-result', handleCommandResult);
    };
  }, [isConnected, on, off, emit]);

  const handleRefresh = () => {
    setRefreshing(true);
    if (isConnected) {
      emit('device-status');
    }
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleQuickCommand = (command) => {
    if (!isConnected) {
      Alert.alert('Not Connected', 'Please check your connection to the Jarvis server.');
      return;
    }
    emit('text-command', { command });
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatUptime = (seconds) => {
    if (!seconds) return '0h';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[theme.colors.primary]}
          progressBackgroundColor={theme.colors.surface}
        />
      }
    >
      {/* Status Card */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.statusHeader}>
            <Title style={styles.cardTitle}>System Status</Title>
            <Chip
              mode="outlined"
              style={[
                styles.statusChip,
                { borderColor: isConnected ? theme.colors.success : theme.colors.error }
              ]}
              textStyle={{
                color: isConnected ? theme.colors.success : theme.colors.error
              }}
            >
              {isConnected ? 'Connected' : 'Offline'}
            </Chip>
          </View>

          {systemStatus && (
            <View style={styles.systemStats}>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Memory Usage</Text>
                <Text style={styles.statValue}>{systemStatus.memory?.percentage || 0}%</Text>
              </View>
              <ProgressBar
                progress={(systemStatus.memory?.percentage || 0) / 100}
                color={
                  systemStatus.memory?.percentage > 80
                    ? theme.colors.error
                    : systemStatus.memory?.percentage > 60
                    ? theme.colors.warning
                    : theme.colors.success
                }
                style={styles.progressBar}
              />

              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Uptime</Text>
                  <Text style={styles.infoValue}>{formatUptime(systemStatus.uptime)}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>CPU Cores</Text>
                  <Text style={styles.infoValue}>{systemStatus.cpu?.count || 'N/A'}</Text>
                </View>
              </View>
            </View>
          )}

          {!systemStatus && isConnected && (
            <Paragraph style={styles.loadingText}>Loading system status...</Paragraph>
          )}

          {!isConnected && (
            <Paragraph style={styles.offlineText}>
              Unable to connect to Jarvis server. Check your network connection.
            </Paragraph>
          )}
        </Card.Content>
      </Card>

      {/* Quick Commands */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Quick Commands</Title>
          <View style={styles.quickCommands}>
            {[
              'Get system info',
              'Volume up',
              'List files',
              'Open calculator',
              'Show processes',
              'Send notification test'
            ].map((command, index) => (
              <Button
                key={index}
                mode="contained"
                style={styles.quickCommandButton}
                contentStyle={styles.quickCommandContent}
                onPress={() => handleQuickCommand(command)}
                disabled={!isConnected}
              >
                {command}
              </Button>
            ))}
          </View>
        </Card.Content>
      </Card>

      {/* Recent Commands */}
      {recentCommands.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Recent Commands</Title>
            {recentCommands.map((command) => (
              <Surface key={command.id} style={styles.commandItem}>
                <View style={styles.commandHeader}>
                  <Text style={styles.commandText}>{command.command}</Text>
                  <Text style={styles.commandTime}>{formatTime(command.timestamp)}</Text>
                </View>
                <Text style={styles.commandResponse}>{command.response}</Text>
                <View style={[
                  styles.commandStatus,
                  { backgroundColor: command.success ? theme.colors.success : theme.colors.error }
                ]} />
              </Surface>
            ))}
          </Card.Content>
        </Card>
      )}

      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  card: {
    margin: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  cardTitle: {
    color: theme.colors.text,
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  statusChip: {
    backgroundColor: 'transparent',
  },
  systemStats: {
    marginTop: theme.spacing.sm,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  statLabel: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.sm,
  },
  statValue: {
    color: theme.colors.text,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: theme.spacing.md,
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.xs,
    marginBottom: 2,
  },
  infoValue: {
    color: theme.colors.text,
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.medium,
  },
  loadingText: {
    color: theme.colors.placeholder,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  offlineText: {
    color: theme.colors.error,
    textAlign: 'center',
  },
  quickCommands: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: theme.spacing.sm,
  },
  quickCommandButton: {
    margin: theme.spacing.xs,
    backgroundColor: theme.colors.primary,
  },
  quickCommandContent: {
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
  },
  commandItem: {
    padding: theme.spacing.sm,
    marginVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.small,
    backgroundColor: theme.colors.card,
    position: 'relative',
  },
  commandHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  commandText: {
    color: theme.colors.text,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    flex: 1,
  },
  commandTime: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.xs,
  },
  commandResponse: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.xs,
  },
  commandStatus: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderTopLeftRadius: theme.borderRadius.small,
    borderBottomLeftRadius: theme.borderRadius.small,
  },
  bottomSpacing: {
    height: theme.spacing.xl,
  },
});

export default HomeScreen;
