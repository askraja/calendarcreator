import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.askraja.shrivaishnavapanchangam',
  appName: 'Shri Vaishnava Panchangam',
  webDir: 'dist',
  zoomEnabled: true,
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
  },
  android: {
    zoomEnabled: true,
  },
  ios: {
    contentInset: 'always',
    allowsLinkPreview: false,
    preferredContentMode: 'mobile',
    zoomEnabled: true,
  },
};

export default config;
