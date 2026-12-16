import Link from "next/link";
import { MessageCircle } from "lucide-react";

const animalWorlds = [
  { name: "Cats", icon: "🐱" },
  { name: "Dogs", icon: "🐶" },
  { name: "Capybaras", icon: "🦫" },
  { name: "Lions", icon: "🦁" },
  { name: "Lamas", icon: "🦙" },
  { name: "Tigers", icon: "🐯" },
  { name: "Squirrels", icon: "🐿️" },
];

function PawPrint({ className }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="43" rx="17" ry="13" />
      <ellipse cx="12" cy="27" rx="7" ry="10" transform="rotate(-24 12 27)" />
      <ellipse cx="26" cy="15" rx="7" ry="10" transform="rotate(-8 26 15)" />
      <ellipse cx="41" cy="15" rx="7" ry="10" transform="rotate(8 41 15)" />
      <ellipse cx="54" cy="27" rx="7" ry="10" transform="rotate(24 54 27)" />
    </svg>
  );
}

export default function MessageInboxPage() {
  return (
    <main className="message-page message-world-page" aria-labelledby="kitty-world-title">
      <div className="message-world-frame">
        <nav className="message-world-categories" aria-label="Animal worlds">
          {animalWorlds.map((animal) => (
            <span className="message-world-category" key={animal.name}>
              <span className="message-world-category-icon" aria-hidden="true">{animal.icon}</span>
              {animal.name}
            </span>
          ))}
        </nav>

        <section className="message-world-hero">
          <div className="message-world-copy">
            <h1 id="kitty-world-title">Welcome to Kitty World</h1>
            <div className="message-world-divider" aria-hidden="true">
              <span />
              <PawPrint className="message-world-divider-paw" />
              <span />
            </div>
            <p>Chat, connect and be part of our cute community! <span aria-hidden="true">♡</span></p>
            <Link className="message-world-chat-link" href="/message/community">
              <MessageCircle size={17} aria-hidden="true" />
              Join the community chat
            </Link>
          </div>
          <img
            className="message-world-kitty"
            src="/kitty-world-cat.png"
            alt=""
            aria-hidden="true"
          />
        </section>
      </div>
    </main>
  );
}
