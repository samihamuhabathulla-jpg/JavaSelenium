import { Dimensions } from 'react-native';

// Get the screen dimensions
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Base dimensions for scaling (6.72-inch device)
const BASE_WIDTH = 412; // Typical width for 6.72-inch devices
const BASE_HEIGHT = 915; // Typical height for 6.72-inch devices

// Calculate scale factors
const widthScale = SCREEN_WIDTH / BASE_WIDTH;
const heightScale = SCREEN_HEIGHT / BASE_HEIGHT;

// Use the smaller scale factor to ensure elements don't get too large
const scale = Math.min(widthScale, heightScale);

// Text size scaling function
export const scaleFontSize = (size) => {
  // Minimum and maximum scale factors to prevent extreme scaling
  const minScale = 0.8;
  const maxScale = 1.2;
  
  // Calculate scaled size with limits
  const scaledSize = size * Math.min(Math.max(scale, minScale), maxScale);
  
  // Round to nearest whole number
  return Math.round(scaledSize);
};

// Predefined text sizes
export const TEXT_SIZES = {
  // Headers
  h1: scaleFontSize(28),
  h2: scaleFontSize(24),
  h3: scaleFontSize(20),
  h4: scaleFontSize(18),
  
  // Body text
  bodyLarge: scaleFontSize(16),
  bodyMedium: scaleFontSize(14),
  bodySmall: scaleFontSize(12),
  
  // Special cases
  button: scaleFontSize(16),
  caption: scaleFontSize(12),
  label: scaleFontSize(14),
};

// Layout scaling function for dimensions
export const scaleDimension = (dimension) => {
  return Math.round(dimension * scale);
};

// Get text style with scaling
export const getTextStyle = (size, weight = 'normal', color = null) => {
  return {
    fontSize: TEXT_SIZES[size] || scaleFontSize(16),
    fontWeight: weight,
    ...(color && { color }),
  };
}; 