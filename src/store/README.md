# Redux Store with Serialization Middleware

This Redux setup includes custom middleware for checking non-serializable data and logging state changes, plus utilities for serializing complex User objects for localStorage.

## Features

### 1. Serialization Middleware (`serializationMiddleware.js`)

- **Non-serializable Data Detection**: Automatically detects and warns about non-serializable values in actions and state
- **State Change Logging**: Logs every state change to the console with before/after comparison
- **Development-friendly**: Provides detailed warnings with paths to problematic data

### 2. User Serialization Utilities (`userSerializer.js`)

- **Complex Object Serialization**: Handles Date objects, nested Permission objects, and metadata
- **localStorage Integration**: Enhanced `setTokens` and `getTokens` functions
- **Type Safety**: Proper serialization/deserialization of complex nested structures

## Usage

### Basic Redux Setup

```javascript
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setUser, setUserTokens } from '../store/slices/userSlice';

const MyComponent = () => {
  const dispatch = useAppDispatch();
  const { currentUser } = useAppSelector(state => state.user);
  
  // This will automatically serialize complex data for localStorage
  const handleLogin = (userData) => {
    dispatch(setUser(userData));
    dispatch(setUserTokens({ 
      accessToken: 'token', 
      user: userData,
      expiresAt: new Date() 
    }));
  };
};
```

### Direct Serialization Usage

```javascript
import { serializeUser, deserializeUser, setTokens, getTokens } from '../utils/userSerializer';

// Serialize complex user object
const user = {
  id: '123',
  createdAt: new Date(),
  permissions: [{ grantedAt: new Date(), name: 'admin' }]
};

const serialized = serializeUser(user);
localStorage.setItem('user', serialized);

// Deserialize back to proper objects
const retrieved = localStorage.getItem('user');
const deserialized = deserializeUser(retrieved);
// deserialized.createdAt is now a proper Date object
```

### Enhanced Token Management

```javascript
import { setTokens, getTokens } from '../utils/userSerializer';

// Save tokens with complex user data
setTokens({
  accessToken: 'jwt-token',
  refreshToken: 'refresh-token',
  expiresAt: new Date(Date.now() + 3600000),
  user: {
    id: '123',
    createdAt: new Date(),
    permissions: [/* complex permission objects */]
  }
});

// Retrieve tokens with properly deserialized data
const tokens = getTokens();
// tokens.expiresAt is a Date object
// tokens.user.createdAt is a Date object
// tokens.user.permissions[0].grantedAt is a Date object
```

## Console Output

The middleware provides detailed logging:

```
🔄 State Change: user/setUser
  Action: { type: 'user/setUser', payload: {...} }
  Previous State: {...}
  Next State: {...}

⚠️ Non-serializable value found in action at path: action.payload.someFunction
  Action: user/setUser
  Value: function() {...}
```

## Supported Data Types

### Automatically Handled:
- Date objects → ISO strings
- Nested Permission objects with dates
- User profile data with preferences
- Metadata objects with recursive date handling

### Detected as Non-serializable:
- Functions
- RegExp objects
- Error objects
- Class instances (other than Date)
- Circular references

## File Structure

```
src/store/
├── middleware/
│   └── serializationMiddleware.js
├── slices/
│   └── userSlice.js
├── hooks.js
├── store.js
└── README.md

src/utils/
└── userSerializer.js
```

## Configuration

The middleware is automatically included in the store configuration. To disable in production:

```javascript
// In store.js
middleware: (getDefaultMiddleware) =>
  getDefaultMiddleware({
    serializableCheck: false,
  }).concat(
    process.env.NODE_ENV === 'development' ? serializationMiddleware : []
  ),
```