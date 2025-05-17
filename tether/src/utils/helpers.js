// Update the formatPhoneNumber function to better handle international formats
export const formatPhoneNumber = (phone, countryCode) => {
  if (!phone) return null;
  
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // If the number already starts with the country code, return as is
  if (cleaned.startsWith(countryCode)) {
    return `+${cleaned}`;
  }
  
  // Add the country code if it's not already there
  return `+${countryCode}${cleaned}`;
};

// Update the validatePhoneNumber function to support international formats
export const validatePhoneNumber = (phone) => {
  if (!phone) return false;
  
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Check if the number is at least 5 digits (minimum valid length)
  if (cleaned.length < 5) return false;
  
  // Check if the number is not too long (maximum valid length)
  if (cleaned.length > 15) return false;
  
  return true;
};


export const validateSocialLink = (platform, url) => {
  if (!url) return null;
  
  // Special handling for email
  if (platform === 'email') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(url) ? `mailto:${url}` : null;
  }
  
  // If it's already a full URL, validate it
  if (url.startsWith('http')) {
    return url;
  }
  
  // Remove @ symbol if present
  const username = url.replace('@', '');
  
  // Validate based on platform
  switch (platform) {
    case 'instagram':
      return `https://instagram.com/${username}`;
    case 'facebook':
      return `https://www.facebook.com/${username}`;
    case 'twitter':
      return `https://x.com/${username}`;
    case 'linkedin':
      return `https://linkedin.com/in/${username}`;
    case 'threads':
      return `https://www.threads.net/@${username}`;
    case 'snapchat':
      return `https://www.snapchat.com/add/${username}`;
    case 'discord':
      // Only accept full Discord profile URLs
      if (url.startsWith('https://discord.com/users/') || url.startsWith('https://discordapp.com/users/')) {
        return url;
      }
      return null;
    default:
      return null;
  }
};

export const syncContactState = (tethered, pinned, contactId, updates) => {
  const updatedTethered = tethered.map(contact => 
    contact.id === contactId ? { ...contact, ...updates } : contact
  );
  
  const updatedPinned = pinned.map(contact => 
    contact.id === contactId ? { ...contact, ...updates } : contact
  );
  
  return { updatedTethered, updatedPinned };
}; 