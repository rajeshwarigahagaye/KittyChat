"use client";
import React, { useState, useEffect } from 'react';
import './Search.css';
import { FaSearch } from "react-icons/fa";
import { UserPlus, MessageCircle, X } from 'lucide-react';
import { useUser } from '@clerk/nextjs';

export default function Search() {
  const { user: currentUser } = useUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [followingUsers, setFollowingUsers] = useState(new Set());
  const [showResults, setShowResults] = useState(false);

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

  // Search users with debouncing
  useEffect(() => {
    if (searchTerm.trim().length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    const debounceTimer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/users?query=${encodeURIComponent(searchTerm)}`);
        if (response.ok) {
          const users = await response.json();
          setSearchResults(users);
          setShowResults(true);
        }
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm]);

  const handleInputChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    console.log('Search submitted:', searchTerm);
  };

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

  const clearSearch = () => {
    setSearchTerm('');
    setSearchResults([]);
    setShowResults(false);
  };

  return (
    <div className="search-wrap">
      <form onSubmit={handleSubmit} className="search">
        <input
          type="text"
          placeholder="Search users..."
          value={searchTerm}
          onChange={handleInputChange}
          className="searchTerm"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={clearSearch}
            className="clearButton"
            style={{
              position: 'absolute',
              right: '5rem',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '0.5rem',
              display: 'flex',
              alignItems: 'center',
              color: '#340E34'
            }}
          >
            <X size={20} />
          </button>
        )}
        <button type="submit" className="searchButton">
          <FaSearch />
        </button>
      </form>

      {loading && (
        <div style={{ 
          marginTop: '1rem', 
          textAlign: 'center', 
          color: '#666',
          marginLeft: '8rem'
        }}>
          Searching...
        </div>
      )}

      {showResults && searchResults.length > 0 && (
        <div style={{
          marginTop: '1rem',
          marginLeft: '8rem',
          marginRight: '1rem',
          backgroundColor: 'white',
          borderRadius: '8px',
          border: '2px solid #340E34',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          maxHeight: '400px',
          overflowY: 'auto'
        }}>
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
                  src={user.imageUrl || '/default-avatar.png'}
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
                  <p style={{
                    fontSize: '0.875rem',
                    color: '#666',
                    margin: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {user.email}
                  </p>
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
                >
                  <MessageCircle size={20} />
                </button>

                {followingUsers.has(user.id) ? (
                  <button
                    onClick={() => handleUnfollow(user.id)}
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

      {showResults && searchTerm.trim().length >= 2 && !loading && searchResults.length === 0 && (
        <div style={{
          marginTop: '1rem',
          textAlign: 'center',
          color: '#666',
          marginLeft: '8rem',
          padding: '2rem',
          backgroundColor: '#faf8fb',
          borderRadius: '8px',
          border: '2px solid #340E34'
        }}>
          No users found
        </div>
      )}
    </div>
  );
}
