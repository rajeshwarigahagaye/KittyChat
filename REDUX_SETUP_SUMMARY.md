# Redux Toolkit Setup with Serialization Middleware

## What Was Created

### 1. Redux Store Configuration
- **`src/store/store.js`** - Main store configuration with custom middleware
- **`src/store/hooks.js`** - Typed Redux hooks for the application
- **`src/store/slices/userSlice.js`** - User state management slice

### 2. Custom Middleware
- **`src/store/middleware/serializationMiddleware.js`** - Middleware that:
  - Detects non-serializable data in actions and state
  - Logs every state change to console with before/after comparison
  - Provides detailed warnings with paths to problematic data

### 3. User Serialization Utilities
- **`src/utils/userSerializer.js`** - Complete serialization system for:
  - Complex User objects with Date fields
  - Nested Permission objects with expiration dates
  - User profile data with preferences
  - Metadata objects with recursive date handling
  - Enhanced `setTokens` and `getTokens` functions for localStorage

### 4. Example Implementation
- **`src/components/UserExample.jsx`** - Demo component showing:
  - How to use Redux with complex user data
  - Automatic serialization to localStorage
  - Non-serializable data detection
  - State persistence across page refreshes

### 5. Testing & Documentation
- **`src/utils/__tests__/userSerializer.test.js`** - Test suite for serialization utilities
- **`src/store/README.md`** - Comprehensive documentation

## Key Features

### Middleware Capabilities
```javascript
// Automatically detects and warns about:
const problematicAction = {
  type: 'SET_USER',
  payload: {
    user: {
      id: '123',
      someFunction: () => {}, // ❌ Non-serializable
      someRegex: /test/g,     // ❌ Non-serializable
      createdAt: new Date()   // ✅ Will be serialized properly
    }
  }
};
```

### Serialization Features
```javascript
// Handles complex nested structures:
const complexUser = {
  id: '123',
  createdAt: new Date(),           // → ISO string
  permissions: [{
    grantedAt: new Date(),         // → ISO string
    expiresAt: new Date()          // → ISO string
  }],
  profile: {
    birthDate: new Date(),         // → ISO string
    preferences: {
      lastUpdated: new Date()      // → ISO string
    }
  }
};

// Automatic localStorage integration:
dispatch(setUserTokens({
  accessToken: 'jwt-token',
  user: complexUser,
  expiresAt: new Date()
}));
// ✅ Automatically serialized and saved to localStorage
```

## Usage Examples

### Basic Redux Usage
```javascript
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setUser, initializeFromStorage } from '../store/slices/userSlice';

const MyComponent = () => {
  const dispatch = useAppDispatch();
  const { currentUser, isAuthenticated } = useAppSelector(state => state.user);
  
  useEffect(() => {
    dispatch(initializeFromStorage()); // Load from localStorage
  }, []);
  
  const handleLogin = (userData) => {
    dispatch(setUser(userData)); // Automatically handles serialization
  };
};
```

### Direct Serialization
```javascript
import { serializeUser, deserializeUser } from '../utils/userSerializer';

// Manual serialization
const serialized = serializeUser(complexUserObject);
localStorage.setItem('user', serialized);

// Manual deserialization
const retrieved = localStorage.getItem('user');
const user = deserializeUser(retrieved);
// All Date objects are properly restored
```

## Console Output Examples

### State Change Logging
```
🔄 State Change: user/setUser
  Action: { type: 'user/setUser', payload: {...} }
  Previous State: { user: { currentUser: null, ... } }
  Next State: { user: { currentUser: {...}, ... } }
```

### Non-Serializable Warnings
```
⚠️ Non-serializable value found in action at path: action.payload.someFunction
  Action: user/setUser
  Value: function() {...}
```

## Installation & Setup

1. **Dependencies installed**: `@reduxjs/toolkit`, `react-redux`
2. **Provider added** to `src/main.jsx`
3. **Store configured** with custom middleware
4. **Ready to use** - just import the hooks and start dispatching actions

## Testing

Run the test suite:
```bash
node src/utils/__tests__/userSerializer.test.js
```

Or start the development server and use the example component:
```bash
npm run dev
```

Then open the browser and interact with the UserExample component to see:
- Real-time state logging in console
- Serialized data in localStorage (DevTools → Application → Local Storage)
- Non-serializable data warnings when triggered

## Next Steps

1. Replace the example `userSlice` with your actual user management logic
2. Add additional slices for other parts of your application state
3. Customize the middleware logging format if needed
4. Add more specific serialization logic for other complex objects in your app