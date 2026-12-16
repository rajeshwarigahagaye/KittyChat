import "./MainContent.css";
import Image from "next/image";

export default function MainContent() {
  return (
    <section className="content" aria-label="Welcome to Kitty World">
      <h1 className="welcome-title">Welcome to Kitty World</h1>
      <p className="welcome-subtitle">Chat, connect and be part of our cute community! <span aria-hidden="true">♡</span></p>
      <Image
        className="welcome-cat"
        src="/kitty-world-cat.png"
        alt="A sleeping kitten curled up on a purple cushion"
        width={506}
        height={231}
        sizes="(max-width: 768px) 92vw, 42rem"
        priority
      />
    </section>
  );
}
