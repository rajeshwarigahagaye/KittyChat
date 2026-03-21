// src/Layout/TopNav/TopNav.jsx
"use client";
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import "./TopNav.css";
import Search from "../../Common/Search/Search";
export default function TopNav() {
  return (
    <nav className="top-nav-container">
      <div className="searchbar">
        <Search />
      </div>
      <div className="auth-section">
        <SignedOut>
          <SignInButton mode="modal">
            <button className="login-button">Login</button>
          </SignInButton>

        </SignedOut>
        <SignedIn>
          <div className="w-10 h-10 min-w-[2.5rem] min-h-[2.5rem] flex-shrink-0 mr-9">
            <UserButton appearance={{
            elements: {
              userButtonAvatarBox: "w-10 h-10 min-w-[2.5rem] min-h-[2.5rem]",
              userButtonTrigger: "focus:shadow-none"
            }
          }} afterSignOutUrl="/" />
          </div>
        </SignedIn>
      </div>
    </nav>
  );
}