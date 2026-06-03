import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.giftwishbook.app',
  appName: '礼物小手账',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
