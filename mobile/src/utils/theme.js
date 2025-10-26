import { DefaultTheme } from 'react-native-paper';

export const theme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: '#00a2ff',
    accent: '#ff00a2',
    background: '#0a0a0a',
    surface: '#1a1a2e',
    card: '#16213e',
    text: '#ffffff',
    disabled: '#666666',
    placeholder: '#999999',
    backdrop: 'rgba(0, 0, 0, 0.5)',
    notification: '#4ade80',
    error: '#ef4444',
    success: '#4ade80',
    warning: '#f59e0b',
    info: '#3b82f6',
  },
  
  gradients: {
    primary: ['#00a2ff', '#ff00a2'],
    secondary: ['#a2ff00', '#00a2ff'],
    background: ['#0a0a0a', '#1a1a2e'],
  },
  
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  borderRadius: {
    small: 6,
    medium: 12,
    large: 20,
    round: 50,
  },
  
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
    xxl: 32,
  },
  
  fontWeight: {
    normal: '400',
    medium: '500',
    bold: '700',
  },
};
