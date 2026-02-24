"use client";
import { useState } from 'react';
import { FaEdit, FaSave, FaTimes } from 'react-icons/fa';

export default function EditableAboutMe({ initialBio = '', initialLocation = '', userId }) {
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(initialBio);
  const [location, setLocation] = useState(initialLocation);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio, location }),
      });

      if (response.ok) {
        setIsEditing(false);
      } else {
        alert('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setBio(initialBio);
    setLocation(initialLocation);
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
            <label>Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              rows={4}
              maxLength={500}
            />
            <span className="char-count">{bio.length}/500</span>
          </div>
          <div className="form-group">
            <label>Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Where are you from?"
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
          background: white;
          border: 2px solid #340E34;
          border-radius: 12px;
          padding: 1.5rem;
          margin: 1rem 0;
          box-shadow: 0 2px 8px rgba(52, 14, 52, 0.1);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding-bottom: 0.75rem;
          border-bottom: 2px solid #f0f0f0;
        }

        .section-header h3 {
          margin: 0;
          color: #340E34;
          font-size: 1.25rem;
        }

        .edit-btn, .save-btn, .cancel-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border: 2px solid #340E34;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }

        .edit-btn {
          background: white;
          color: #340E34;
        }

        .edit-btn:hover {
          background: #340E34;
          color: white;
        }

        .save-btn {
          background: #340E34;
          color: white;
        }

        .save-btn:hover:not(:disabled) {
          background: #4a1a4a;
        }

        .save-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .cancel-btn {
          background: white;
          color: #666;
          border-color: #999;
        }

        .cancel-btn:hover:not(:disabled) {
          background: #f0f0f0;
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
          color: #340E34;
          font-weight: 600;
        }

        .form-group textarea,
        .form-group input {
          width: 100%;
          padding: 0.75rem;
          border: 2px solid #340E34;
          border-radius: 6px;
          font-family: inherit;
          font-size: 1rem;
          resize: vertical;
        }

        .form-group textarea:focus,
        .form-group input:focus {
          outline: none;
          border-color: #4a1a4a;
          box-shadow: 0 0 0 3px rgba(52, 14, 52, 0.1);
        }

        .char-count {
          display: block;
          text-align: right;
          font-size: 0.75rem;
          color: #666;
          margin-top: 0.25rem;
        }

        .view-mode {
          color: #333;
        }

        .info-item {
          margin-bottom: 1rem;
        }

        .info-item:last-child {
          margin-bottom: 0;
        }

        .info-item strong {
          display: block;
          color: #340E34;
          margin-bottom: 0.25rem;
        }

        .info-item p {
          margin: 0;
          color: #666;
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
