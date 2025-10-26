import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LogBox } from 'react-native';

import AppNavigator from './src/navigation/AppNavigator';
import { theme } from './src/utils/theme';
import { SocketProvider } from './src/services/SocketService';

// Ignore specific warnings
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'VirtualizedLists should never be nested',
]);

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <SocketProvider>
          <NavigationContainer theme={theme}>
            <AppNavigator />
            <StatusBar style="light" backgroundColor="#0a0a0a" />
          </NavigationContainer>
        </SocketProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
