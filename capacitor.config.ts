import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.app',
  appName: 'whiteboard-promark',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  android: {
    webContentsDebuggingEnabled: true,
    allowMixedContent: true,
    // Use captureInput instead for better touch performance
    captureInput: true,
    useLegacyBridge: false
  }
};

export default config;