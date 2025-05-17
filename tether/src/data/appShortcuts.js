/**
 * App Shortcuts configuration data
 * Contains information about external apps that can be launched from the application
 */
import { Platform } from 'react-native';

/**
 * List of app shortcuts with their configuration details
 * Each app has:
 * - id: unique identifier
 * - name: display name
 * - icon: icon name from Ionicons
 * - color: brand color for the icon background
 * - type: app type identifier
 * - urlScheme: deep link URL scheme (when applicable)
 * - webUrl: fallback web URL (when applicable)
 */
export const APP_SHORTCUTS = [
  { 
    id: 'whatsapp', 
    name: 'WhatsApp', 
    icon: 'logo-whatsapp', 
    color: '#25D366',
    type: 'whatsapp',
    urlScheme: Platform.select({
      ios: 'whatsapp://',
      android: 'android-app://com.whatsapp',
    }),
    webUrl: 'https://web.whatsapp.com',
  },
  { 
    id: 'telegram', 
    name: 'Telegram', 
    icon: 'paper-plane', 
    color: '#0088cc',
    type: 'telegram',
    urlScheme: Platform.select({
      ios: 'tg://',
      android: 'android-app://org.telegram.messenger',
    }),
    webUrl: 'https://web.telegram.org',
  },
  { 
    id: 'signal', 
    name: 'Signal', 
    icon: 'signal-messenger', 
    color: '#3A76F0',
    type: 'signal',
    urlScheme: Platform.select({
      ios: 'signal://',
      android: 'android-app://org.thoughtcrime.securesms',
    }),
    webUrl: 'https://signal.me/',
  },
  { 
    id: 'instagram', 
    name: 'Instagram', 
    icon: 'logo-instagram', 
    color: '#E4405F',
    type: 'instagram',
    urlScheme: Platform.select({
      ios: 'instagram://',
      android: 'android-app://com.instagram.android',
    }),
    webUrl: 'https://instagram.com/',
  },
  { 
    id: 'facebook', 
    name: 'Facebook', 
    icon: 'logo-facebook', 
    color: '#1877F2',
    type: 'facebook',
    urlScheme: Platform.select({
      ios: 'fb://',
      android: 'android-app://com.facebook.katana',
    }),
    webUrl: 'https://facebook.com/',
  },
  { 
    id: 'twitter', 
    name: 'X', 
    icon: 'square-x-twitter', 
    color: '#000000',
    type: 'twitter',
    urlScheme: Platform.select({
      ios: 'twitter://',
      android: 'android-app://com.twitter.android',
    }),
    webUrl: 'https://twitter.com/',
  },
  { 
    id: 'linkedin', 
    name: 'LinkedIn', 
    icon: 'logo-linkedin', 
    color: '#0A66C2',
    type: 'linkedin',
    urlScheme: Platform.select({
      ios: 'linkedin://',
      android: 'android-app://com.linkedin.android',
    }),
    webUrl: 'https://linkedin.com/',
  },
  { 
    id: 'threads', 
    name: 'Threads', 
    icon: 'threads', 
    color: '#000000',
    type: 'threads',
    urlScheme: Platform.select({
      ios: 'threads://',
      android: 'android-app://com.instagram.barcelona',
    }),
    webUrl: 'https://threads.net/',
  },
  { 
    id: 'snapchat', 
    name: 'Snapchat', 
    icon: 'logo-snapchat', 
    color: '#F6BE00',
    type: 'snapchat',
    urlScheme: Platform.select({
      ios: 'snapchat://',
      android: 'android-app://com.snapchat.android',
    }),
    webUrl: 'https://snapchat.com/',
  },
  { 
    id: 'email', 
    name: 'Email', 
    icon: 'mail', 
    color: '#EA4335',
    type: 'email',
    urlScheme: Platform.select({
      ios: 'mailto:',
      android: 'mailto:',
    }),
    webUrl: 'mailto:',
  },
  { 
    id: 'messenger', 
    name: 'Messenger', 
    icon: 'chatbubble-ellipses', 
    color: '#0084FF',
    type: 'messenger',
    urlScheme: Platform.select({
      ios: 'fb-messenger://',
      android: 'android-app://com.facebook.orca',
    }),
    webUrl: 'https://m.me/',
  },
  { 
    id: 'discord', 
    name: 'Discord', 
    icon: 'discord', 
    color: '#5865F2',
    type: 'discord',
    urlScheme: Platform.select({
      ios: 'discord://',
      android: 'android-app://com.discord',
    }),
    webUrl: 'https://discord.com/channels/@me',
  },
];
