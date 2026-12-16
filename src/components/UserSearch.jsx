"use client";
import { useState, useEffect } from 'react';
import { Search, UserPlus, MessageCircle, X } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import { apiFetch } from "@/utils/apiFetch";
import { logClientError } from "@/utils/errorHandling";

export default function UserSearch() {
  const { user: currentUser } = useUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [followingUsers, setFollowingUsers] = useState(new Set());
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch current following list on mount
  useEffect(() => {
    const fetchFollowing = async () => {
      try {
        const response = await apiFetch('/api/follow');
        if (response.ok) {
          const data = await response.json();
          const followingIds = new Set(data.following.map(u => u.id));
          setFollowingUsers(followingIds);
        }
      } catch (error) {
        logClientError('FOLLOWING_LIST_FAILED', error);
      }
    };

    if (currentUser) {
      fetchFollowing();
    }
  }, [currentUser]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length < 2) {
      setSearchResults([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setSearchResults([]);
    const debounceTimer = setTimeout(async () => {
      setErrorMessage("");
      try {
        const response = await apiFetch(`/api/users?query=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("User search failed.");
        const users = await response.json();
        setSearchResults(users);
      } catch (error) {
        if (error.name !== "AbortError") {
          logClientError('USER_SEARCH_FAILED', error);
          setErrorMessage("Search is unavailable. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(debounceTimer);
      controller.abort();
    };
  }, [searchQuery]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (searchQuery.trim().length < 2) {
      setErrorMessage("Enter at least 2 characters to search.");
    }
  };

  const handleFollow = async (userId) => {
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await apiFetch('/api/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: userId }),
      });

      if (response.ok) {
        setFollowingUsers(prev => new Set([...prev, userId]));
        setSuccessMessage("User followed.");
      } else {
        throw new Error("Could not follow this user.");
      }
    } catch (error) {
      logClientError('FOLLOW_USER_FAILED', error);
      setErrorMessage("Could not follow this user. Please try again.");
    }
  };

  const handleUnfollow = async (userId) => {
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await apiFetch('/api/follow', {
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
        setSuccessMessage("User unfollowed.");
      } else {
        throw new Error("Could not unfollow this user.");
      }
    } catch (error) {
      logClientError('UNFOLLOW_USER_FAILED', error);
      setErrorMessage("Could not unfollow this user. Please try again.");
    }
  };

  const handleMessage = async (userId) => {
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await apiFetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: userId }),
      });

      if (response.ok) {
        const conversation = await response.json();
        window.location.href = `/chat/${conversation.id}`;
      } else {
        throw new Error("Could not start this conversation.");
      }
    } catch (error) {
      logClientError('START_CONVERSATION_FAILED', error);
      setErrorMessage("Could not start a conversation. Please try again.");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="absolute left-3 text-gray-400 w-5 h-5 pointer-events-none" aria-hidden="true" />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => { setSearchQuery(event.target.value); setErrorMessage(""); setSuccessMessage(""); }}
          aria-label="Search users by name or email"
          placeholder="Search people..."
          className="w-full min-w-0 pl-10 pr-24 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-zinc-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => { setSearchQuery(""); setErrorMessage(""); setSuccessMessage(""); }}
            aria-label="Clear search"
            className="absolute right-16 p-2 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        <button type="submit" className="absolute right-2 rounded-md bg-violet-700 p-2 text-white hover:bg-violet-800" aria-label="Search users">
          <Search className="w-5 h-5" />
        </button>
      </form>

      {loading && (
        <div className="mt-4 text-center text-gray-500">
          Searching...
        </div>
      )}

      {errorMessage && <p className="mt-3 text-center text-red-600" role="alert">{errorMessage}</p>}
      {successMessage && <p className="mt-3 text-center text-green-700" role="status">{successMessage}</p>}

      {searchQuery.trim().length >= 2 && !loading && !errorMessage && searchResults.length === 0 && (
        <div className="mt-4 text-center text-gray-500 dark:text-gray-400">No users found</div>
      )}

      {searchResults.length > 0 && (
        <div className="mt-4 space-y-2 bg-white dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-lg">
          {searchResults.map((user) => (
            <div
              key={user.id}
              className="flex flex-col gap-3 p-4 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors sm:flex-row sm:items-center sm:justify-between"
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
                  {user.email && (
                    <a
                      href={`mailto:${encodeURIComponent(user.email)}`}
                      className="block truncate text-sm text-gray-500 hover:underline dark:text-gray-400"
                    >
                      {user.email}
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => handleMessage(user.id)}
                  aria-label={`Send ${user.username || "user"} a message`}
                  className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  title="Send message"
                >
                  <MessageCircle className="w-5 h-5" />
                </button>

                {followingUsers.has(user.id) ? (
                  <button
                    onClick={() => handleUnfollow(user.id)}
                    aria-label={`Unfollow ${user.username || "user"}`}
                    className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                  >
                    Following
                  </button>
                ) : (
                  <button
                    onClick={() => handleFollow(user.id)}
                    aria-label={`Follow ${user.username || "user"}`}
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

    </div>
  );
}
