/**
 * Simple tests for userSerializer utilities
 * Run with: node src/utils/__tests__/userSerializer.test.js
 */

import { serializeUser, deserializeUser, setTokens, getTokens } from '../userSerializer.js';

// Mock localStorage for testing
const localStorageMock = {
  store: {},
  getItem: function(key) {
    return this.store[key] || null;
  },
  setItem: function(key, value) {
    this.store[key] = value.toString();
  },
  removeItem: function(key) {
    delete this.store[key];
  },
  clear: function() {
    this.store = {};
  }
};

global.localStorage = localStorageMock;

// Test data
const testUser = {
  id: '123',
  email: 'test@example.com',
  name: 'Test User',
  createdAt: new Date('2023-01-15T10:30:00Z'),
  updatedAt: new Date('2023-12-01T15:45:30Z'),
  lastLoginAt: new Date('2023-12-01T16:00:00Z'),
  permissions: [
    {
      id: 'perm1',
      name: 'read_posts',
      grantedAt: new Date('2023-01-15T10:30:00Z'),
      expiresAt: new Date('2024-12-31T23:59:59Z')
    },
    {
      id: 'perm2',
      name: 'write_posts',
      grantedAt: new Date('2023-02-01T09:00:00Z'),
      expiresAt: null
    }
  ],
  profile: {
    firstName: 'Test',
    lastName: 'User',
    birthDate: new Date('1990-05-15'),
    preferences: {
      theme: 'dark',
      notifications: true,
      lastUpdated: new Date('2023-12-01T12:00:00Z')
    }
  },
  metadata: {
    loginCount: 42,
    lastIpAddress: '192.168.1.1',
    deviceInfo: {
      browser: 'Chrome',
      os: 'Windows',
      registeredAt: new Date('2023-01-15T10:30:00Z')
    }
  }
};

console.log('🧪 Testing User Serialization Utilities\n');

// Test 1: Basic serialization/deserialization
console.log('Test 1: Basic serialization/deserialization');
const serialized = serializeUser(testUser);
console.log('✓ Serialized user to JSON');

const deserialized = deserializeUser(serialized);
console.log('✓ Deserialized user from JSON');

// Verify Date objects are properly restored
console.log('Date restoration check:');
console.log('  Original createdAt:', testUser.createdAt instanceof Date, testUser.createdAt);
console.log('  Deserialized createdAt:', deserialized.createdAt instanceof Date, deserialized.createdAt);
console.log('  Dates match:', testUser.createdAt.getTime() === deserialized.createdAt.getTime());

// Test 2: Token management
console.log('\nTest 2: Token management');
const testTokens = {
  accessToken: 'jwt-access-token',
  refreshToken: 'jwt-refresh-token',
  expiresAt: new Date(Date.now() + 3600000),
  user: testUser
};

setTokens(testTokens);
console.log('✓ Saved tokens to localStorage');

const retrievedTokens = getTokens();
console.log('✓ Retrieved tokens from localStorage');

console.log('Token verification:');
console.log('  Access token matches:', testTokens.accessToken === retrievedTokens.accessToken);
console.log('  User ID matches:', testTokens.user.id === retrievedTokens.user.id);
console.log('  ExpiresAt is Date:', retrievedTokens.expiresAt instanceof Date);
console.log('  User createdAt is Date:', retrievedTokens.user.createdAt instanceof Date);

// Test 3: Edge cases
console.log('\nTest 3: Edge cases');

// Null user
const nullSerialized = serializeUser(null);
const nullDeserialized = deserializeUser(nullSerialized);
console.log('✓ Null user handled:', nullDeserialized === null);

// Empty string
const emptyDeserialized = deserializeUser('');
console.log('✓ Empty string handled:', emptyDeserialized === null);

// Invalid JSON
const invalidDeserialized = deserializeUser('invalid-json');
console.log('✓ Invalid JSON handled:', invalidDeserialized === null);

console.log('\n🎉 All tests completed!');
console.log('\nTo see this in action:');
console.log('1. Start the development server: npm run dev');
console.log('2. Open the app in your browser');
console.log('3. Click the "Login" button to see serialization in action');
console.log('4. Check the browser console for middleware logs');
console.log('5. Check localStorage in DevTools to see serialized data');