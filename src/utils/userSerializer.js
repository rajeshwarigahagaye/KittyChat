import { logSafeError } from "./errorHandling.js";

/**
 * Utility functions for serializing complex User objects with Dates and nested Permission objects
 * for localStorage storage
 */

const hasLocalStorage = () => {
  try {
    return typeof globalThis !== 'undefined' && !!globalThis.localStorage;
  } catch {
    return false;
  }
};

/**
 * Serializes a User object with complex nested data into clean JSON
 * @param {Object} user - User object to serialize
 * @returns {string} - JSON string ready for localStorage
 */
export const serializeUser = (user) => {
  if (!user || typeof user !== 'object') {
    return JSON.stringify(user);
  }

  const serialized = {
    ...user,
    // Convert Date objects to ISO strings
    createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : user.createdAt,
    updatedAt: user.updatedAt instanceof Date ? user.updatedAt.toISOString() : user.updatedAt,
    lastLoginAt: user.lastLoginAt instanceof Date ? user.lastLoginAt.toISOString() : user.lastLoginAt,
    
    // Handle nested Permission objects
    permissions: user.permissions ? serializePermissions(user.permissions) : null,
    
    // Handle nested profile data
    profile: user.profile ? serializeProfile(user.profile) : null,
    
    // Handle any other nested objects
    metadata: user.metadata ? serializeMetadata(user.metadata) : null
  };

  return JSON.stringify(serialized);
};

/**
 * Deserializes a User object from localStorage JSON string
 * @param {string} userJson - JSON string from localStorage
 * @returns {Object} - Deserialized User object with proper Date objects
 */
export const deserializeUser = (userJson) => {
  if (!userJson) return null;

  try {
    const user = JSON.parse(userJson);
    if (!user || typeof user !== 'object') return user;
    
    return {
      ...user,
      // Convert ISO strings back to Date objects
      createdAt: user.createdAt ? new Date(user.createdAt) : null,
      updatedAt: user.updatedAt ? new Date(user.updatedAt) : null,
      lastLoginAt: user.lastLoginAt ? new Date(user.lastLoginAt) : null,
      
      // Deserialize nested objects
      permissions: user.permissions ? deserializePermissions(user.permissions) : null,
      profile: user.profile ? deserializeProfile(user.profile) : null,
      metadata: user.metadata ? deserializeMetadata(user.metadata) : null
    };
  } catch (error) {
    logSafeError("USER_DESERIALIZATION_FAILED", error);
    return null;
  }
};

/**
 * Serializes Permission objects array
 * @param {Array} permissions - Array of Permission objects
 * @returns {Array} - Serialized permissions array
 */
const serializePermissions = (permissions) => {
  if (!Array.isArray(permissions)) return permissions;
  
  return permissions.map(permission => ({
    ...permission,
    grantedAt: permission.grantedAt instanceof Date ? permission.grantedAt.toISOString() : permission.grantedAt,
    expiresAt: permission.expiresAt instanceof Date ? permission.expiresAt.toISOString() : permission.expiresAt
  }));
};

/**
 * Deserializes Permission objects array
 * @param {Array} permissions - Array of serialized Permission objects
 * @returns {Array} - Deserialized permissions array
 */
const deserializePermissions = (permissions) => {
  if (!Array.isArray(permissions)) return permissions;
  
  return permissions.map(permission => ({
    ...permission,
    grantedAt: permission.grantedAt ? new Date(permission.grantedAt) : null,
    expiresAt: permission.expiresAt ? new Date(permission.expiresAt) : null
  }));
};

/**
 * Serializes user profile data
 * @param {Object} profile - User profile object
 * @returns {Object} - Serialized profile object
 */
const serializeProfile = (profile) => {
  return {
    ...profile,
    birthDate: profile.birthDate instanceof Date ? profile.birthDate.toISOString() : profile.birthDate,
    preferences: profile.preferences ? {
      ...profile.preferences,
      lastUpdated: profile.preferences.lastUpdated instanceof Date 
        ? profile.preferences.lastUpdated.toISOString() 
        : profile.preferences.lastUpdated
    } : null
  };
};

/**
 * Deserializes user profile data
 * @param {Object} profile - Serialized profile object
 * @returns {Object} - Deserialized profile object
 */
const deserializeProfile = (profile) => {
  return {
    ...profile,
    birthDate: profile.birthDate ? new Date(profile.birthDate) : null,
    preferences: profile.preferences ? {
      ...profile.preferences,
      lastUpdated: profile.preferences.lastUpdated ? new Date(profile.preferences.lastUpdated) : null
    } : null
  };
};

/**
 * Serializes metadata object
 * @param {Object} metadata - User metadata object
 * @returns {Object} - Serialized metadata object
 */
const serializeMetadata = (metadata) => {
  const serialized = { ...metadata };
  
  // Handle any Date objects in metadata
  Object.keys(serialized).forEach(key => {
    if (serialized[key] instanceof Date) {
      serialized[key] = serialized[key].toISOString();
    } else if (typeof serialized[key] === 'object' && serialized[key] !== null) {
      // Recursively handle nested objects
      serialized[key] = serializeMetadata(serialized[key]);
    }
  });
  
  return serialized;
};

/**
 * Deserializes metadata object
 * @param {Object} metadata - Serialized metadata object
 * @returns {Object} - Deserialized metadata object
 */
const deserializeMetadata = (metadata) => {
  const deserialized = { ...metadata };
  
  // Handle any ISO date strings in metadata
  Object.keys(deserialized).forEach(key => {
    if (typeof deserialized[key] === 'string' && isISODateString(deserialized[key])) {
      deserialized[key] = new Date(deserialized[key]);
    } else if (typeof deserialized[key] === 'object' && deserialized[key] !== null) {
      // Recursively handle nested objects
      deserialized[key] = deserializeMetadata(deserialized[key]);
    }
  });
  
  return deserialized;
};

/**
 * Checks if a string is a valid ISO date string
 * @param {string} str - String to check
 * @returns {boolean} - True if valid ISO date string
 */
const isISODateString = (str) => {
  const isoDateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
  return isoDateRegex.test(str) && !isNaN(Date.parse(str));
};

/**
 * Enhanced setTokens function that properly serializes user data
 * @param {Object} tokens - Token object containing user data
 */
export const setTokens = (tokens) => {
  try {
    if (!hasLocalStorage()) return null;

    const serializedTokens = {
      ...tokens,
      user: tokens.user ? JSON.parse(serializeUser(tokens.user)) : null,
      expiresAt: tokens.expiresAt instanceof Date ? tokens.expiresAt.toISOString() : tokens.expiresAt
    };
    
    globalThis.localStorage.setItem('tokens', JSON.stringify(serializedTokens));
    return serializedTokens;
  } catch (error) {
    logSafeError("TOKEN_STORAGE_FAILED", error);
    return null;
  }
};

/**
 * Enhanced getTokens function that properly deserializes user data
 * @returns {Object|null} - Deserialized token object or null
 */
export const getTokens = () => {
  try {
    if (!hasLocalStorage()) return null;

    const tokensJson = globalThis.localStorage.getItem('tokens');
    if (!tokensJson) return null;
    
    const tokens = JSON.parse(tokensJson);
    
    return {
      ...tokens,
      user: tokens.user ? deserializeUser(JSON.stringify(tokens.user)) : null,
      expiresAt: tokens.expiresAt ? new Date(tokens.expiresAt) : null
    };
  } catch (error) {
    logSafeError("TOKEN_RETRIEVAL_FAILED", error);
    return null;
  }
}
