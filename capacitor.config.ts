import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.srivaishnava.panchangam',
  appName: 'Sri Vaishnava Panchangam',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
