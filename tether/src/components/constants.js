export const COLORS = {
  primary: '#6C63FF',       // Modern Purple
  secondary: '#FF6584',     // Soft Pink
  accent: '#32D74B',        // Fresh Green
  background: '#1A1A1A',    // Dark Background
  card: '#2C2C2E',          // Dark Card
  textPrimary: '#FFFFFF',   // White Text
  textSecondary: '#AEAEB2', // Light Gray Text
  textLight: '#FFFFFF',     // White Text
  success: '#32D74B',       // Green
  danger: '#FF453A',        // Red
  warning: '#FFD60A',       // Yellow
  info: '#0A84FF',          // Blue
  border: '#3A3A3C',        // Dark Border
  modalBg: 'rgba(0, 0, 0, 0.95)', // Dark Modal Background
  gradientStart: '#6C63FF', // Gradient Start (Purple)
  gradientEnd: '#FF6584',   // Gradient End (Pink)
};

export const LIGHT_COLORS = {
  primary: '#6C63FF',       // Same Modern Purple
  secondary: '#FF6584',     // Same Soft Pink
  accent: '#32D74B',        // Same Fresh Green
  background: '#F5F5F7',    // Light Background
  card: '#FFFFFF',          // White Card
  textPrimary: '#1C1C1E',   // Dark Text
  textSecondary: '#636366', // Dark Gray Text
  textLight: '#1C1C1E',     // Dark Text
  success: '#32D74B',       // Same Green
  danger: '#FF453A',        // Same Red
  warning: '#FFD60A',       // Same Yellow
  info: '#0A84FF',          // Same Blue
  border: '#E5E5EA',        // Light Border
  modalBg: 'rgba(255, 255, 255, 0.95)', // Light Modal Background
  gradientStart: '#6C63FF', // Same Gradient Start
  gradientEnd: '#FF6584',   // Same Gradient End
};

export const SOCIAL_PLATFORMS = {
  instagram: {
    name: 'Instagram',
    color: '#E1306C',
    icon: 'instagram',
    autoLink: (username) => `https://instagram.com/${username.replace('@', '')}`,
  },
  whatsapp: {
    name: 'WhatsApp',
    color: '#25D366',
    icon: 'whatsapp',
    autoLink: (phone) => `https://wa.me/${phone}`,
  },
  telegram: {
    name: 'Telegram',
    color: '#0088CC',
    icon: 'telegram',
    autoLink: (phone) => `tg://resolve?phone=${phone}`,
  },
  signal: {
    name: 'Signal',
    color: '#3A76F0',
    icon: 'signal-messenger',
    autoLink: (identifier) => {
      // Check if the identifier is a phone number (contains only digits)
      if (/^\d+$/.test(identifier)) {
        return `https://signal.me/#p/+${identifier}`;
      }
      // If it's a username/ID, use the username format
      return `https://signal.me/#u/${identifier.replace('@', '')}`;
    },
  },
  snapchat: {
    name: 'Snapchat',
    color: '#F6BE00',
    lightColor: '#BA8E23',
    icon: 'snapchat',
    autoLink: (username) => `https://www.snapchat.com/add/${username.replace('@', '')}`,
  },
  facebook: {
    name: 'Facebook',
    color: '#3b5998',
    icon: 'facebook',
    autoLink: (username) => `https://www.facebook.com/${username}`,
  },
  twitter: {
    name: 'Twitter',
    color: '#000000',
    icon: 'square-x-twitter',
    autoLink: (username) => `https://x.com/${username.replace('@', '')}`,
  },
  threads: {
    name: 'Threads',
    color: '#000000',
    icon: 'threads',
    autoLink: (username) => `https://www.threads.net/@${username.replace('@', '')}`,
  },
  linkedin: {
    name: 'LinkedIn',
    color: '#0077B5',
    icon: 'linkedin',
    autoLink: (username) => `https://linkedin.com/in/${username}`,
  },
  discord: {
    name: 'Discord',
    color: '#5865F2',
    icon: 'discord',
    autoLink: (username) => `https://discord.com/users/${username.replace('@', '')}`,
  },
  email: {
    name: 'Email',
    color: '#EA4335',
    icon: 'email',
    autoLink: (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email) ? `mailto:${email}` : null;
    },
  },
}; 