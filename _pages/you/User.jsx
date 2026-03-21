"use client";
import React, { useState, useEffect } from 'react';
import './User.css';
import { FaEdit, FaMapMarkerAlt, FaEnvelope } from 'react-icons/fa';
import { useUser, SignOutButton } from "@clerk/nextjs";
import ActivityBar from '../../src/components/ActivityBar';
import EditableAboutMe from '../../src/components/EditableAboutMe';

const User = () => {
    const { isLoaded, isSignedIn, user } = useUser();
    const [stats, setStats] = useState({
        followers: 0,
        following: 0,
        posts: 0,
    });
    const [profileData, setProfileData] = useState({
        bio: '',
        location: '',
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfileStats = async () => {
            try {
                // First, ensure user exists in database
                await fetch('/api/user/ensure');

                // Then fetch profile stats
                const response = await fetch('/api/profile/stats');
                if (response.ok) {
                    const data = await response.json();
                    setStats({
                        followers: data.followers,
                        following: data.following,
                        posts: data.posts,
                    });
                    if (data.user) {
                        setProfileData({
                            bio: data.user.bio || '',
                            location: data.user.location || '',
                        });
                    }
                }
            } catch (error) {
                console.error('Error fetching profile stats:', error);
            } finally {
                setLoading(false);
            }
        };

        if (isSignedIn) {
            fetchProfileStats();
        }
    }, [isSignedIn]);

    if (!isLoaded || loading) {
        return <div className="loading">Loading profile...</div>;
    }

    if (!isSignedIn) {
        return <p>Please sign in to view this page.</p>;
    }

    return (
        <div className="profile-container">
            {/* Header Section */}
            <header className="profile-header">
                <div className="profile-banner"></div>
                <div className="profile-main-info">
                    <div className="profile-avatar">
                        <img src={user.imageUrl} alt="Profile" />
                    </div>
                    <div className="profile-text">
                        <h1>{user.fullName || user.username || "User"}</h1>
                        <p className="role">@{user.username || user.primaryEmailAddress?.emailAddress.split('@')[0]}</p>
                    </div>
                </div>
            </header>

            {/* Activity Bar */}
            <div className="activity-section">
                <ActivityBar 
                    followers={stats.followers}
                    following={stats.following}
                    posts={stats.posts}
                />
            </div>

            {/* Content Grid */}
            <div className="profile-grid">
                <section className="profile-card about">
                    <EditableAboutMe 
                        initialBio={profileData.bio}
                        initialLocation={profileData.location}
                        userId={user.id}
                    />
                    
                    <div className="contact-info-card">
                        <h3>Contact Information</h3>
                        <div className="contact-details">
                            <p><FaEnvelope /> {user.primaryEmailAddress?.emailAddress}</p>
                            {profileData.location && (
                                <p><FaMapMarkerAlt /> {profileData.location}</p>
                            )}
                        </div>
                    </div>
                    
                    <div className="auth-actions">
                        <SignOutButton>
                            <button className="logout-btn">Logout</button>
                        </SignOutButton>
                    </div>
                </section>

                <section className="profile-card stats">
                    <h3>Quick Stats</h3>
                    <div className="stat-item">
                        <span>Member Since</span>
                        <strong>{new Date(user.createdAt).toLocaleDateString()}</strong>
                    </div>
                    <div className="stat-item">
                        <span>Total Posts</span>
                        <strong>{stats.posts}</strong>
                    </div>
                    <div className="stat-item">
                        <span>Connections</span>
                        <strong>{stats.followers + stats.following}</strong>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default User;
