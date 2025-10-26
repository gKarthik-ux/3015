import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Linking,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  Text,
  Switch,
  Divider,
  List,
  TextInput,
  Surface,
  Portal,
  Dialog,
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSocket } from '../services/SocketService';
import { theme } from '../utils/theme';

const SettingsScreen = () => {
  const { isConnected } = useSocket();
  const [settings, setSettings] = useState({
    voiceEnabled: true,
    autoListen: false,
    notifications: true,
    vibration: true,
    serverUrl: 'http://192.168.1.100:3001',
    language: 'en-US',
    voiceSpeed: 1.0,
    autoConnect: true,
    keepScreenOn: false,
  });

  const [showServerDialog, setShowServerDialog] = useState(false);
  const [tempServerUrl, setTempServerUrl] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('jarvis_mobile_settings');
      if (savedSettings) {
        setSettings({ ...settings, ...JSON.parse(savedSettings) });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async (newSettings = settings) => {
    try {
      await AsyncStorage.setItem('jarvis_mobile_settings', JSON.stringify(newSettings));
      setSettings(newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings');
    }
  };

  const handleToggle = (key) => {
    const newSettings = { ...settings, [key]: !settings[key] };
    saveSettings(newSettings);
  };

  const handleServerUrlChange = () => {
    setTempServerUrl(settings.serverUrl);
    setShowServerDialog(true);
  };

  const saveServerUrl = () => {
    if (tempServerUrl.trim()) {
      const newSettings = { ...settings, serverUrl: tempServerUrl.trim() };
      saveSettings(newSettings);
      setShowServerDialog(false);
      Alert.alert(
        'Server URL Updated',
        'Please restart the app for changes to take effect.',
        [{ text: 'OK' }]
      );
    }
  };

  const resetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            const defaultSettings = {
              voiceEnabled: true,
              autoListen: false,
              notifications: true,
              vibration: true,
              serverUrl: 'http://192.168.1.100:3001',
              language: 'en-US',
              voiceSpeed: 1.0,
              autoConnect: true,
              keepScreenOn: false,
            };
            saveSettings(defaultSettings);
            Alert.alert('Success', 'Settings have been reset to default');
          }
        }
      ]
    );
  };

  const openHelp = () => {
    Alert.alert(
      'Help & Support',
      'For help with setup and troubleshooting:\n\n' +
      '1. Make sure your PC and phone are on the same network\n' +
      '2. Ensure the Jarvis backend is running on your PC\n' +
      '3. Update the server URL to match your PC\'s IP address\n' +
      '4. Check firewall settings on your PC\n\n' +
      'For more help, visit our documentation.',
      [
        { text: 'OK' },
        {
          text: 'Documentation',
          onPress: () => Linking.openURL('https://github.com/your-repo/jarvis-docs')
        }
      ]
    );
  };

  const testConnection = () => {
    if (isConnected) {
      Alert.alert('Connection Test', 'Successfully connected to Jarvis server!');
    } else {
      Alert.alert(
        'Connection Failed',
        'Could not connect to the server. Please check:\n\n' +
        '• Server URL is correct\n' +
        '• PC is running Jarvis backend\n' +
        '• Both devices are on same network\n' +
        '• Firewall allows the connection'
      );
    }
  };

  const renderToggleSetting = (title, description, key, icon) => (
    <List.Item
      title={title}
      description={description}
      left={props => <List.Icon {...props} icon={icon} />}
      right={() => (
        <Switch
          value={settings[key]}
          onValueChange={() => handleToggle(key)}
          color={theme.colors.primary}
        />
      )}
      titleStyle={styles.listTitle}
      descriptionStyle={styles.listDescription}
      style={styles.listItem}
    />
  );

  return (
    <ScrollView style={styles.container}>
      {/* Connection Status */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Connection Status</Title>
          <View style={styles.connectionStatus}>
            <View style={[
              styles.statusDot,
              { backgroundColor: isConnected ? theme.colors.success : theme.colors.error }
            ]} />
            <Text style={styles.statusText}>
              {isConnected ? 'Connected to PC' : 'Disconnected'}
            </Text>
          </View>
          <Button
            mode="contained"
            style={styles.testButton}
            onPress={testConnection}
          >
            Test Connection
          </Button>
        </Card.Content>
      </Card>

      {/* Voice Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Voice Settings</Title>
          <Divider style={styles.divider} />
          
          {renderToggleSetting(
            'Voice Recognition',
            'Enable voice commands',
            'voiceEnabled',
            'microphone'
          )}
          
          {renderToggleSetting(
            'Auto-Listen Mode',
            'Automatically start listening after command',
            'autoListen',
            'microphone-outline'
          )}

          <List.Item
            title="Voice Speed"
            description={`Current: ${settings.voiceSpeed}x`}
            left={props => <List.Icon {...props} icon="speedometer" />}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
            style={styles.listItem}
          />
        </Card.Content>
      </Card>

      {/* App Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>App Settings</Title>
          <Divider style={styles.divider} />
          
          {renderToggleSetting(
            'Push Notifications',
            'Receive notifications from Jarvis',
            'notifications',
            'bell'
          )}
          
          {renderToggleSetting(
            'Vibration',
            'Vibrate on voice recognition',
            'vibration',
            'vibrate'
          )}
          
          {renderToggleSetting(
            'Auto Connect',
            'Connect automatically on app start',
            'autoConnect',
            'wifi'
          )}
          
          {renderToggleSetting(
            'Keep Screen On',
            'Prevent screen from turning off during use',
            'keepScreenOn',
            'cellphone'
          )}
        </Card.Content>
      </Card>

      {/* Server Settings */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Server Settings</Title>
          <Divider style={styles.divider} />
          
          <List.Item
            title="Server URL"
            description={settings.serverUrl}
            left={props => <List.Icon {...props} icon="server" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={handleServerUrlChange}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
            style={styles.listItem}
          />
        </Card.Content>
      </Card>

      {/* About */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>About</Title>
          <Divider style={styles.divider} />
          
          <List.Item
            title="Version"
            description="1.0.0"
            left={props => <List.Icon {...props} icon="information" />}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
          />
          
          <List.Item
            title="Help & Support"
            description="Get help with setup and troubleshooting"
            left={props => <List.Icon {...props} icon="help-circle" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={openHelp}
            titleStyle={styles.listTitle}
            descriptionStyle={styles.listDescription}
            style={styles.listItem}
          />
        </Card.Content>
      </Card>

      {/* Actions */}
      <Surface style={styles.actionsSection}>
        <Button
          mode="contained"
          style={[styles.actionButton, { backgroundColor: theme.colors.error }]}
          onPress={resetSettings}
        >
          Reset to Defaults
        </Button>
      </Surface>

      {/* Server URL Dialog */}
      <Portal>
        <Dialog
          visible={showServerDialog}
          onDismiss={() => setShowServerDialog(false)}
        >
          <Dialog.Title>Server URL</Dialog.Title>
          <Dialog.Content>
            <Paragraph style={styles.dialogDescription}>
              Enter the URL where your Jarvis backend server is running. 
              Usually this is your PC's IP address with port 3001.
            </Paragraph>
            <TextInput
              mode="outlined"
              placeholder="http://192.168.1.100:3001"
              value={tempServerUrl}
              onChangeText={setTempServerUrl}
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.serverInput}
            />
            <Paragraph style={styles.serverHint}>
              Example: http://192.168.1.100:3001
            </Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowServerDialog(false)}>Cancel</Button>
            <Button onPress={saveServerUrl}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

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
  connectionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.small,
    marginBottom: theme.spacing.md,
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
  testButton: {
    backgroundColor: theme.colors.primary,
  },
  actionsSection: {
    margin: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.medium,
  },
  actionButton: {
    marginVertical: theme.spacing.xs,
  },
  dialogDescription: {
    color: theme.colors.placeholder,
    marginBottom: theme.spacing.md,
  },
  serverInput: {
    marginBottom: theme.spacing.sm,
  },
  serverHint: {
    color: theme.colors.placeholder,
    fontSize: theme.fontSize.xs,
    fontStyle: 'italic',
  },
  bottomSpacing: {
    height: theme.spacing.xl,
  },
});

export default SettingsScreen;
