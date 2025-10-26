export const theme = {
  colors: {
    primary: '#00a2ff',
    secondary: '#ff00a2',
    accent: '#a2ff00',
    background: {
      primary: '#0a0a0a',
      secondary: '#1a1a2e',
      tertiary: '#16213e'
    },
    text: {
      primary: '#ffffff',
      secondary: '#b0b0b0',
      muted: '#666666'
    },
    status: {
      success: '#4ade80',
      error: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6'
    }
  },
  
  gradients: {
    primary: 'linear-gradient(135deg, #00a2ff 0%, #ff00a2 100%)',
    secondary: 'linear-gradient(135deg, #a2ff00 0%, #00a2ff 100%)',
    background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%)'
  },
  
  shadows: {
    small: '0 2px 4px rgba(0, 0, 0, 0.3)',
    medium: '0 4px 12px rgba(0, 0, 0, 0.4)',
    large: '0 8px 24px rgba(0, 0, 0, 0.5)',
    glow: '0 0 20px rgba(0, 162, 255, 0.3)'
  },
  
  border: {
    radius: {
      small: '6px',
      medium: '12px',
      large: '20px'
    }
  },
  
  spacing: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
    xxl: '48px'
  },
  
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
    sizes: {
      xs: '12px',
      sm: '14px',
      md: '16px',
      lg: '18px',
      xl: '24px',
      xxl: '32px'
    },
    weights: {
      normal: 400,
      medium: 500,
      bold: 700
    }
  },
  
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px'
  }
};
