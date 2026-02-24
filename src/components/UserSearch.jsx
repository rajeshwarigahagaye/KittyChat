"use client";
import { useState, useEffect } from 'react';
import { Search, UserPlus, MessageCircle, X } from 'lucide-react';
import { useUser } from '@clerk/nextjs';

export default function UserSearch() {
  const { user: currentUser } = useUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [followingUsers, setFollowingUsers] = useState(new Set());

  // Fetch current following list on mount
  useEffect(() => {
    const fetchFollowing = async () => {
      try {
        const response = await fetch('/api/follow');
        if (response.ok) {
          const data = await response.json();
          const followingIds = new Set(data.following.map(u => u.id));
          setFollowingUsers(followingIds);
        }
      } catch (error) {
        console.error('Error fetching following:', error);
      }
    };

    if (currentUser) {
      fetchFollowing();
    }
  }, [currentUser]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const debounceTimer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/users?query=${encodeURIComponent(searchQuery)}`);
        if (response.ok) {
          const users = await response.json();
          setSearchResults(users);
        }
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  const handleFollow = async (userId) => {
    try {
      const response = await fetch('/api/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: userId }),
      });

      if (response.ok) {
        setFollowingUsers(prev => new Set([...prev, userId]));
      }
    } catch (error) {
      console.error('Follow error:', error);
    }
  };

  const handleUnfollow = async (userId) => {
    try {
      const response = await fetch('/api/follow', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: userId }),
      });

      if (response.ok) {
        setFollowingUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(userId);
          return newSet;
        });
      }
    } catch (error) {
      console.error('Unfollow error:', error);
    }
  };

  const handleMessage = async (userId) => {
    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: userId }),
      });

      if (response.ok) {
        const conversation = await response.json();
        window.location.href = `/chat/${conversation.id}`;
      }
    } catch (error) {
      console.error('Message error:', error);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search users by name or email..."
          className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {loading && (
        <div className="mt-4 text-center text-gray-500">
          Searching...
        </div>
      )}

      {searchResults.length > 0 && (
        <div className="mt-4 space-y-2 bg-white dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-lg">
          {searchResults.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
            >
              <div className="flex items-center space-x-3 flex-1">
                <img
                  src={user.imageUrl || '/default-avatar.png'}
                  alt={user.username || user.email}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">
                    {user.username || user.email?.split('@')[0]}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleMessage(user.id)}
                  className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  title="Send message"
                >
                  <MessageCircle className="w-5 h-5" />
                </button>

                {followingUsers.has(user.id) ? (
                  <button
                    onClick={() => handleUnfollow(user.id)}
                    className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                  >
                    Following
                  </button>
                ) : (
                  <button
                    onClick={() => handleFollow(user.id)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center space-x-1"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Follow</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {searchQuery.trim().length >= 2 && !loading && searchResults.length === 0 && (
        <div className="mt-4 text-center text-gray-500 dark:text-gray-400">
          No users found
        </div>
      )}
    </div>
  );
}
