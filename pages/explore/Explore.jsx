import './Explore.css';
// Ensure 'Profile' is exported as a named export in ComponentSwitcher
import { Profile } from '../../src/Common/Switcher/ComponentSwitcher';
import Search from '../../src/Common/Search/Search'
export default function Explore() {
  return (
    
    <div className="page">
    <div className="explore-page">
      <header className="explore-header">
        <h1 className="main-title">Stay Inspired</h1>
      </header>

      <div className="explore-grid">
        {Profile?.map((profile, index) => (
          <div key={index} className="explore-card">
            <img 
              className="explore-image" 
              src={profile.imageurl} 
              alt={profile.name} 
            />
            <div className="card-overlay">
              <h2 className="card-title">{profile.name}</h2>
            </div>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
}