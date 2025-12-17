/**
 * Convert user form data to Meta Ads targeting JSON format
 * Used for ad set creation with proper Meta Graph API structure
 */

export interface UserTargeting {
  location?: string; // City, State, Country
  ageMin?: number;
  ageMax?: number;
  gender?: 'all' | 'male' | 'female';
  interests?: string[];
  platforms?: ('facebook' | 'instagram')[];
}

export interface MetaTargeting {
  age_min?: number;
  age_max?: number;
  genders?: number[];
  geo_locations?: {
    countries?: string[];
    cities?: Array<{ key: string; name: string }>;
  };
  flexible_spec?: Array<{
    interests?: Array<{ id: string; name: string }>;
  }>;
  device_platforms?: string[];
  publisher_platforms?: string[];
}

/**
 * Convert gender string to Meta gender IDs
 * 1 = Male, 2 = Female
 */
function getMetaGenders(gender: string): number[] {
  switch (gender?.toLowerCase()) {
    case 'male':
      return [1];
    case 'female':
      return [2];
    case 'all':
    default:
      return [1, 2];
  }
}

/**
 * Convert location string to Meta geo_locations format
 * Note: In production, you'd want to look up proper city IDs from Meta API
 */
function parseLocation(
  location: string
): { countries?: string[]; cities?: Array<{ key: string; name: string }> } {
  // For now, we'll assume India by default and parse city/state
  const parts = location?.split(',').map((p) => p.trim()) || [];

  return {
    countries: ['IN'], // Default to India
    cities:
      parts.length > 0
        ? [
            {
              key: parts[0].toLowerCase().replaceAll(/\s+/g, '_'),
              name: parts[0],
            },
          ]
        : undefined,
  };
}

/**
 * Main function to convert user inputs to Meta targeting JSON
 */
export function toMetaTargeting(userTargeting: UserTargeting): MetaTargeting {
  const metaTargeting: MetaTargeting = {};

  // Set age range
  if (userTargeting.ageMin) {
    metaTargeting.age_min = userTargeting.ageMin;
  }
  if (userTargeting.ageMax) {
    metaTargeting.age_max = userTargeting.ageMax;
  }

  // Set genders
  if (userTargeting.gender) {
    metaTargeting.genders = getMetaGenders(userTargeting.gender);
  }

  // Set location/geo
  if (userTargeting.location) {
    metaTargeting.geo_locations = parseLocation(userTargeting.location);
  }

  // Set interests using flexible_spec
  if (userTargeting.interests && userTargeting.interests.length > 0) {
    metaTargeting.flexible_spec = [
      {
        interests: userTargeting.interests.map((interest) => ({
          id: interest.toLowerCase().replaceAll(/\s+/g, '_'), // Placeholder ID
          name: interest,
        })),
      },
    ];
  }

  // Set device platforms (desktop + mobile by default)
  metaTargeting.device_platforms = ['mobile', 'desktop'];

  // Set publisher platforms (Facebook + Instagram)
  const platforms = userTargeting.platforms || ['facebook', 'instagram'];
  if (platforms.includes('facebook')) {
    metaTargeting.publisher_platforms = [
      ...(metaTargeting.publisher_platforms || []),
      'facebook',
    ];
  }
  if (platforms.includes('instagram')) {
    metaTargeting.publisher_platforms = [
      ...(metaTargeting.publisher_platforms || []),
      'instagram',
    ];
  }

  return metaTargeting;
}

/**
 * Validate user targeting data before sending to Meta API
 */
export function validateTargeting(
  userTargeting: UserTargeting
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Age validation (18-65)
  if (userTargeting.ageMin && (userTargeting.ageMin < 18 || userTargeting.ageMin > 65)) {
    errors.push('Minimum age must be between 18 and 65');
  }
  if (userTargeting.ageMax && (userTargeting.ageMax < 18 || userTargeting.ageMax > 65)) {
    errors.push('Maximum age must be between 18 and 65');
  }
  if (
    userTargeting.ageMin &&
    userTargeting.ageMax &&
    userTargeting.ageMin > userTargeting.ageMax
  ) {
    errors.push('Minimum age cannot be greater than maximum age');
  }

  // Interest validation
  if (!userTargeting.interests?.length) {
    errors.push('At least one interest must be selected');
  }

  // Location validation
  if (!userTargeting.location) {
    errors.push('Location is required');
  }

  // Gender validation
  if (userTargeting.gender && !['all', 'male', 'female'].includes(userTargeting.gender)) {
    errors.push('Invalid gender selection');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
