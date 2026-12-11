import type { ExpoConfig } from 'expo/config';

const BACKGROUND = '#0E1116';

const config: ExpoConfig = {
  name: 'Python Doom Scroll',
  slug: 'python-doom-scroll',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'dark',
  backgroundColor: BACKGROUND,
  ios: {
    bundleIdentifier: 'com.aayushgarg.pythondoomscroll',
    supportsTablet: true,
  },
  android: {
    package: 'com.aayushgarg.pythondoomscroll',
    // Every CI build gets a higher versionCode, so a newer APK installs over an older one.
    versionCode: Number(process.env.ANDROID_VERSION_CODE) || 1,
    adaptiveIcon: {
      backgroundColor: BACKGROUND,
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    // The app needs no microphone, storage or overlay access.
    blockedPermissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
    ],
  },
  web: {
    favicon: './assets/favicon.png',
  },
  plugins: [
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 160,
        resizeMode: 'contain',
        backgroundColor: BACKGROUND,
      },
    ],
    './plugins/withAllApkSignatures',
  ],
};

export default config;
