import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setUser, setUserTokens, clearUser, initializeFromStorage } from '../store/slices/userSlice';

const UserExample = () => {
  const dispatch = useAppDispatch();
  const { currentUser, tokens, isAuthenticated, loading, error } = useAppSelector(state => state.user);

  useEffect(() => {
    // Initialize user data from localStorage on component mount
    dispatch(initializeFromStorage());
  }, [dispatch]);

  const handleLogin = () => {
    // Example user object with complex nested data
    const exampleUser = {
      id: '123',
      email: 'user@example.com',
      name: 'John Doe',
      createdAt: new Date('2023-01-15T10:30:00Z'),
      updatedAt: new Date(),
      lastLoginAt: new Date(),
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
        firstName: 'John',
        lastName: 'Doe',
        birthDate: new Date('1990-05-15'),
        preferences: {
          theme: 'dark',
          notifications: true,
          lastUpdated: new Date()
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

    const exampleTokens = {
      accessToken: 'jwt-access-token-here',
      refreshToken: 'jwt-refresh-token-here',
      expiresAt: new Date(Date.now() + 3600000), // 1 hour from now
      user: exampleUser
    };

    // Set user and tokens - this will automatically serialize and save to localStorage
    dispatch(setUser(exampleUser));
    dispatch(setUserTokens(exampleTokens));
  };

  const handleLogout = () => {
    dispatch(clearUser());
  };

  const handleTestNonSerializable = () => {
    // This will trigger the middleware warning for non-serializable data
    const userWithNonSerializable = {
      id: '456',
      name: 'Test User',
      someFunction: () => console.log('This is not serializable'),
      someRegex: /test/g,
      someError: new Error('Test error')
    };
    
    dispatch(setUser(userWithNonSerializable));
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2>Redux User Management Example</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <button onClick={handleLogin} style={{ marginRight: '10px' }}>
          Login (Set Complex User)
        </button>
        <button onClick={handleLogout} style={{ marginRight: '10px' }}>
          Logout
        </button>
        <button onClick={handleTestNonSerializable}>
          Test Non-Serializable Data (Check Console)
        </button>
      </div>

      <div>
        <h3>Current State:</h3>
        <p><strong>Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}</p>
        <p><strong>Loading:</strong> {loading ? 'Yes' : 'No'}</p>
        {error && <p style={{ color: 'red' }}><strong>Error:</strong> {error}</p>}
        
        {currentUser && (
          <div>
            <h4>User Details:</h4>
            <pre style={{ background: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
              {JSON.stringify(currentUser, null, 2)}
            </pre>
          </div>
        )}

        {tokens && (
          <div>
            <h4>Tokens:</h4>
            <pre style={{ background: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
              {JSON.stringify(tokens, null, 2)}
            </pre>
          </div>
        )}
      </div>

      <div style={{ marginTop: '20px', padding: '10px', background: '#e8f4fd', borderRadius: '4px' }}>
        <h4>Instructions:</h4>
        <ul>
          <li>Click "Login" to set a complex user object with Dates and nested data</li>
          <li>Check the browser console to see state change logs</li>
          <li>Check localStorage to see the serialized data</li>
          <li>Click "Test Non-Serializable Data" to see middleware warnings</li>
          <li>Refresh the page to see data persistence from localStorage</li>
        </ul>
      </div>
    </div>
  );
};

export default UserExample;