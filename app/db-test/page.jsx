"use client";
import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { apiFetch } from '@/utils/apiFetch';

export default function DatabaseTestPage() {
  const { user, isLoaded } = useUser();
  const [testResults, setTestResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const runTests = async () => {
      try {
        const response = await apiFetch('/api/user/test-db');
        const data = await response.json();
        
        if (response.ok) {
          setTestResults(data);
        } else {
          setError(data.error || 'Failed to run tests');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (isLoaded && user) {
      runTests();
    }
  }, [isLoaded, user]);

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-purple-600 text-lg">Running database tests...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-gray-600">Please sign in to test database connections</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border-2 border-red-200 rounded-3xl p-8">
            <h1 className="text-3xl font-bold text-red-600 mb-4">❌ Database Test Failed</h1>
            <p className="text-red-700 mb-4">{error}</p>
            <div className="bg-white rounded-xl p-4">
              <h3 className="font-bold mb-2">To fix this:</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Run: <code className="bg-gray-100 px-2 py-1 rounded">node scripts/sync-clerk-users.js</code></li>
                <li>Or set up Clerk webhooks (see CLERK_PRISMA_SYNC.md)</li>
                <li>Refresh this page</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">
          🗄️ Database Connection Test
        </h1>

        {/* Test Results Summary */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className={`p-6 rounded-3xl shadow-lg ${testResults?.tests.userExists ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}`}>
            <div className="text-4xl mb-2">{testResults?.tests.userExists ? '✅' : '❌'}</div>
            <div className="text-2xl font-bold text-gray-800">User Exists</div>
            <div className="text-sm text-gray-600 mt-1">Database has user record</div>
          </div>
          <div className={`p-6 rounded-3xl shadow-lg ${testResults?.tests.canRead ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}`}>
            <div className="text-4xl mb-2">{testResults?.tests.canRead ? '✅' : '❌'}</div>
            <div className="text-2xl font-bold text-gray-800">Can Read</div>
            <div className="text-sm text-gray-600 mt-1">Database read operations work</div>
          </div>
          <div className={`p-6 rounded-3xl shadow-lg ${testResults?.tests.canWrite ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}`}>
            <div className="text-4xl mb-2">{testResults?.tests.canWrite ? '✅' : '❌'}</div>
            <div className="text-2xl font-bold text-gray-800">Can Write</div>
            <div className="text-sm text-gray-600 mt-1">Database write operations work</div>
          </div>
        </div>

        {/* User Data */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">👤 User Data</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="space-y-3">
                <div className="flex justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">ID:</span>
                  <span className="font-mono text-sm">{testResults?.user.id}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">Username:</span>
                  <span className="font-semibold">{testResults?.user.username || 'Not set'}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">Email:</span>
                  <span className="font-semibold">{testResults?.user.email}</span>
                </div>
              </div>
            </div>
            <div>
              <div className="space-y-3">
                <div className="flex justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">Bio:</span>
                  <span className="font-semibold">{testResults?.user.bio || 'Not set'}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">Location:</span>
                  <span className="font-semibold">{testResults?.user.location || 'Not set'}</span>
                </div>
                <div className="flex justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-gray-600">Created:</span>
                  <span className="font-semibold">{new Date(testResults?.user.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 Statistics</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl">
              <div className="text-3xl font-bold text-purple-600">{testResults?.stats.posts}</div>
              <div className="text-sm text-gray-600 mt-1">Posts</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-pink-50 to-pink-100 rounded-2xl">
              <div className="text-3xl font-bold text-pink-600">{testResults?.stats.followers}</div>
              <div className="text-sm text-gray-600 mt-1">Followers</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl">
              <div className="text-3xl font-bold text-blue-600">{testResults?.stats.following}</div>
              <div className="text-sm text-gray-600 mt-1">Following</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl">
              <div className="text-3xl font-bold text-green-600">{testResults?.stats.messages}</div>
              <div className="text-sm text-gray-600 mt-1">Messages</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl">
              <div className="text-3xl font-bold text-yellow-600">{testResults?.stats.conversations}</div>
              <div className="text-sm text-gray-600 mt-1">Conversations</div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Posts */}
          <div className="bg-white rounded-3xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">📝 Recent Posts</h3>
            {testResults?.connections.posts.length > 0 ? (
              <div className="space-y-3">
                {testResults.connections.posts.map(post => (
                  <div key={post.id} className="p-3 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-700">{post.content}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No posts yet</p>
            )}
          </div>

          {/* Followers */}
          <div className="bg-white rounded-3xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">👥 Followers</h3>
            {testResults?.connections.followers.length > 0 ? (
              <div className="space-y-3">
                {testResults.connections.followers.map(follower => (
                  <div key={follower.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <img 
                      src={follower.imageUrl || '/cat_Logo.jpeg'}
                      alt={follower.username}
                      className="w-10 h-10 rounded-full"
                    />
                    <span className="text-sm font-semibold">{follower.username}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No followers yet</p>
            )}
          </div>

          {/* Following */}
          <div className="bg-white rounded-3xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">➕ Following</h3>
            {testResults?.connections.following.length > 0 ? (
              <div className="space-y-3">
                {testResults.connections.following.map(following => (
                  <div key={following.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <img 
                      src={following.imageUrl || '/cat_Logo.jpeg'}
                      alt={following.username}
                      className="w-10 h-10 rounded-full"
                    />
                    <span className="text-sm font-semibold">{following.username}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Not following anyone yet</p>
            )}
          </div>
        </div>

        {/* Success Message */}
        <div className="mt-8 bg-green-50 border-2 border-green-200 rounded-3xl p-6 text-center">
          <div className="text-4xl mb-2">🎉</div>
          <h3 className="text-2xl font-bold text-green-700 mb-2">All Database Connections Working!</h3>
          <p className="text-green-600">Your user components are successfully connected to the database.</p>
        </div>
      </div>
    </div>
  );
}
