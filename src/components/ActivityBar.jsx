"use client";

export default function ActivityBar({ followers = 0, following = 0, posts = 0 }) {
  return (
    <div className="activity-bar">
      <div className="stat-item">
        <div className="stat-number">{followers}</div>
        <div className="stat-label">Followers</div>
      </div>
      <div className="stat-divider"></div>
      <div className="stat-item">
        <div className="stat-number">{following}</div>
        <div className="stat-label">Following</div>
      </div>
      <div className="stat-divider"></div>
      <div className="stat-item">
        <div className="stat-number">{posts}</div>
        <div className="stat-label">Posts</div>
      </div>

      <style jsx>{`
        .activity-bar {
          display: flex;
          justify-content: space-around;
          align-items: center;
          background: var(--surface);
          border: 2px solid var(--accent);
          border-radius: 12px;
          padding: 1.5rem;
          margin: 1rem 0;
          box-shadow: var(--shadow-soft);
        }

        .stat-item {
          text-align: center;
          flex: 1;
        }

        .stat-number {
          font-size: 2rem;
          font-weight: bold;
          color: var(--accent-strong);
          margin-bottom: 0.25rem;
        }

        .stat-label {
          font-size: 0.875rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .stat-divider {
          width: 1px;
          height: 40px;
          background: var(--border);
        }

        @media (max-width: 768px) {
          .activity-bar {
            padding: 1rem;
          }

          .stat-number {
            font-size: 1.5rem;
          }

          .stat-label {
            font-size: 0.75rem;
          }
        }
      `}</style>
    </div>
  );
}
