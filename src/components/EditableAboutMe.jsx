"use client";
import { useState } from 'react';
import { FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import { useToast } from './ToastProvider';
import { apiFetch } from "@/utils/apiFetch";
import { logClientError } from "@/utils/errorHandling";

export default function EditableAboutMe({ initialBio = '', initialLocation = '' }) {
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(initialBio);
  const [location, setLocation] = useState(initialLocation);
  const [savedBio, setSavedBio] = useState(initialBio);
  const [savedLocation, setSavedLocation] = useState(initialLocation);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await apiFetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio, location }),
      }, { notify: false });

      if (response.redirected) throw new Error('Please sign in again to update your profile.');

      let result;
      try {
        result = await response.json();
      } catch (parseError) {
        logClientError('PROFILE_UPDATE_RESPONSE_INVALID', parseError);
        throw new Error('The server response could not be read. Please try again.');
      }

      if (!response.ok) {
        throw new Error(typeof result?.error === 'string' ? result.error : 'Failed to update profile.');
      }
      setSavedBio(bio);
      setSavedLocation(location);
      setIsEditing(false);
      showToast('Profile updated.', 'success');
    } catch (error) {
      logClientError('PROFILE_UPDATE_FAILED', error);
      const message = error instanceof TypeError
        ? 'Could not connect to Kitty. Check your connection and try again.'
        : error instanceof Error
          ? error.message
          : 'Error updating profile.';
      showToast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setBio(savedBio);
    setLocation(savedLocation);
    setIsEditing(false);
  };

  return (
    <div className="about-me-section">
      <div className="section-header">
        <h3>About Me</h3>
        {!isEditing ? (
          <button onClick={() => setIsEditing(true)} className="edit-btn">
            <FaEdit /> Edit
          </button>
        ) : (
          <div className="action-buttons">
            <button onClick={handleSave} className="save-btn" disabled={saving}>
              <FaSave /> {saving ? 'Saving...' : 'Save'}
            </button>
            <button onClick={handleCancel} className="cancel-btn" disabled={saving}>
              <FaTimes /> Cancel
            </button>
          </div>
        )}
      </div>

      {isEditing ? (
        <div className="edit-mode">
          <div className="form-group">
            <label htmlFor="profile-bio">Bio</label>
            <textarea
              id="profile-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              maxLength={500}
            />
            <span className="char-count">{bio.length}/500</span>
          </div>
          <div className="form-group">
            <label htmlFor="profile-location">Location</label>
            <input
              id="profile-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              maxLength={100}
            />
          </div>
        </div>
      ) : (
        <div className="view-mode">
          <div className="info-item">
            <strong>Bio:</strong>
            <p>{bio || 'No bio added yet.'}</p>
          </div>
          <div className="info-item">
            <strong>Location:</strong>
            <p>{location || 'No location added yet.'}</p>
          </div>
        </div>
      )}

      <style jsx>{`
        .about-me-section {
          background: var(--surface);
          border: 2px solid var(--accent);
          border-radius: 12px;
          padding: 1.5rem;
          margin: 1rem 0;
          box-shadow: var(--shadow-soft);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding-bottom: 0.75rem;
          border-bottom: 2px solid var(--border);
        }

        .section-header h3 {
          margin: 0;
          color: var(--accent-strong);
          font-size: 1.25rem;
        }

        .edit-btn, .save-btn, .cancel-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border: 2px solid var(--accent);
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }

        .edit-btn {
          background: var(--surface);
          color: var(--accent-strong);
        }

        .edit-btn:hover {
          background: var(--accent);
          color: white;
        }

        .save-btn {
          background: var(--accent);
          color: white;
        }

        .save-btn:hover:not(:disabled) {
          background: var(--accent-strong);
        }

        .save-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .cancel-btn {
          background: var(--surface);
          color: var(--text-secondary);
          border-color: var(--border);
        }

        .cancel-btn:hover:not(:disabled) {
          background: var(--surface-hover);
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          color: var(--text-primary);
          font-weight: 600;
        }

        .form-group textarea,
        .form-group input {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid var(--border);
          border-radius: 6px;
          color: var(--text-primary);
          background: var(--surface-raised);
          font-family: inherit;
          font-size: 1rem;
          resize: vertical;
        }

        .form-group textarea:focus,
        .form-group input:focus {
          outline: none;
          border-color: var(--focus-ring);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--focus-ring) 18%, transparent);
        }

        .char-count {
          display: block;
          text-align: right;
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-top: 0.25rem;
        }

        .view-mode {
          color: var(--text-primary);
        }

        .info-item {
          margin-bottom: 1rem;
        }

        .info-item:last-child {
          margin-bottom: 0;
        }

        .info-item strong {
          display: block;
          color: var(--accent-strong);
          margin-bottom: 0.25rem;
        }

        .info-item p {
          margin: 0;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        @media (max-width: 768px) {
          .about-me-section {
            padding: 1rem;
          }

          .action-buttons {
            flex-direction: column;
          }

          .edit-btn, .save-btn, .cancel-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
}
