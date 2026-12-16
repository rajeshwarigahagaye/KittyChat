"use client";
import React, { useState, useEffect } from 'react';
import './Search.css';
import { FaSearch } from "react-icons/fa";
import { UserPlus, MessageCircle, X } from 'lucide-react';
import { useUser } from '@clerk/nextjs';
import { apiFetch } from "@/utils/apiFetch";
import { logClientError } from "@/utils/errorHandling";

export default function Search() {
  const { user: currentUser } = useUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [followingUsers, setFollowingUsers] = useState(new Set());
  const [showResults, setShowResults] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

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

  // Search users with debouncing
  useEffect(() => {
    const query = searchTerm.trim();
    if (query.length < 2) {
      setSearchResults([]);
      setShowResults(false);
      setSearchError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setSearchResults([]);
    const debounceTimer = setTimeout(async () => {
      setSearchError("");
      try {
        const response = await apiFetch(`/api/users?query=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        if (response.status === 401) {
          setShowResults(false);
          setSearchError("Sign in to search for people.");
          return;
        }
        if (!response.ok) throw new Error("User search failed.");
        const users = await response.json();
        setSearchResults(users);
        setShowResults(true);
      } catch (error) {
        if (error.name !== "AbortError") {
          logClientError('USER_SEARCH_FAILED', error);
          setSearchError("Search is unavailable. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(debounceTimer);
      controller.abort();
    };
  }, [searchTerm]);

  const handleInputChange = (event) => {
    setSearchTerm(event.target.value);
    setSearchError("");
    setActionError("");
    setActionMessage("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (searchTerm.trim().length < 2) {
      setSearchError("Enter at least 2 characters to search.");
      return;
    }
    setShowResults(true);
  };

  const handleFollow = async (userId) => {
    setActionError("");
    setActionMessage("");
    try {
      const response = await apiFetch('/api/follow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId: userId }),
      });

      if (response.ok) {
        setFollowingUsers(prev => new Set([...prev, userId]));
        setActionMessage("User followed.");
      } else {
        throw new Error("Could not follow this user.");
      }
    } catch (error) {
      logClientError('FOLLOW_USER_FAILED', error);
      setActionError("Could not follow this user. Please try again.");
    }
  };

  const handleUnfollow = async (userId) => {
    setActionError("");
    setActionMessage("");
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
        setActionMessage("User unfollowed.");
      } else {
        throw new Error("Could not unfollow this user.");
      }
    } catch (error) {
      logClientError('UNFOLLOW_USER_FAILED', error);
      setActionError("Could not unfollow this user. Please try again.");
    }
  };

  const handleMessage = async (userId) => {
    setActionError("");
    setActionMessage("");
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
      setActionError("Could not start a conversation. Please try again.");
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    setSearchResults([]);
    setShowResults(false);
    setSearchError("");
    setActionError("");
    setActionMessage("");
  };

  return (
    <div className="search-wrap">
      <form onSubmit={handleSubmit} className={`search${searchTerm ? ' has-clear' : ''}`}>
        <input
          type="text"
          aria-label="Search users"
          placeholder="Search people..."
          value={searchTerm}
          onChange={handleInputChange}
          className="searchTerm"
          aria-controls="user-search-results"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="Clear search"
            className="clearButton"
          >
            <X size={20} />
          </button>
        )}
        <button type="submit" className="searchButton" aria-label="Submit user search">
          <FaSearch />
        </button>
      </form>

      {searchError && <p className="search-feedback search-feedback-overlay error" role="alert">{searchError}</p>}
      {actionError && <p className="search-feedback search-feedback-overlay error" role="alert">{actionError}</p>}
      {actionMessage && <p className="search-feedback search-feedback-overlay" role="status">{actionMessage}</p>}

      {loading && (
        <div className="search-feedback search-feedback-overlay" role="status">
          Searching...
        </div>
      )}

      {showResults && !loading && !searchError && (
        <div className="search-results" id="user-search-results">
          {searchResults.length === 0 && <p className="search-feedback no-users-found" role="status">No users found.</p>}
          {searchResults.map((user) => (
            <div
              key={user.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                borderBottom: '1px solid #f0f0f0',
                transition: 'background-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#faf8fb'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                <img
                  src={user.imageUrl || '/cat_Logo.jpeg'}
                  alt={user.username || user.email}
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid #340E34'
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontWeight: '600',
                    color: '#340E34',
                    margin: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {user.username || user.email?.split('@')[0]}
                  </p>
                  {user.email && (
                    <a
                      href={`mailto:${encodeURIComponent(user.email)}`}
                      style={{
                        display: 'block',
                        fontSize: '0.875rem',
                        color: '#666',
                        margin: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {user.email}
                    </a>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  onClick={() => handleMessage(user.id)}
                  style={{
                    padding: '0.5rem',
                    backgroundColor: '#faf8fb',
                    border: '2px solid #340E34',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#340E34';
                    e.currentTarget.style.color = 'white';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#faf8fb';
                    e.currentTarget.style.color = '#340E34';
                  }}
                  title="Send message"
                  aria-label={`Send ${user.username || "user"} a message`}
                >
                  <MessageCircle size={20} />
                </button>

                {followingUsers.has(user.id) ? (
                  <button
                    onClick={() => handleUnfollow(user.id)}
                    aria-label={`Unfollow ${user.username || "user"}`}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#e0e0e0',
                      color: '#666',
                      border: '2px solid #999',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#d0d0d0';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#e0e0e0';
                    }}
                  >
                    Following
                  </button>
                ) : (
                  <button
                    onClick={() => handleFollow(user.id)}
                    aria-label={`Follow ${user.username || "user"}`}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#340E34',
                      color: 'white',
                      border: '2px solid #340E34',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#4a1a4a';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#340E34';
                    }}
                  >
                    <UserPlus size={16} />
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
