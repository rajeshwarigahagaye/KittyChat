// src/Layout/TopNav/TopNav.jsx
"use client";
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import "./TopNav.css";
import Search from "../../Common/Search/Search";
export default function TopNav({ isMenuOpen, onMenuToggle }) {
  return (
    <nav className="top-nav-container">
      <button
        type="button"
        className="mobile-menu-toggle"
        onClick={onMenuToggle}
        aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-navigation"
      >
        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      <Link href="/" className="mobile-brand" aria-label="Kitty home">
        <Image src="/cat_Logo.jpeg" alt="Kitty" width={52} height={43} priority />
      </Link>
      <div className="searchbar">
        <Search />
      </div>
      <div className="auth-section">
        <SignedOut>
          <SignInButton mode="modal">
            <button className="login-button">Login</button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="signup-button">Sign up</button>
          </SignUpButton>
        </SignedOut>
        <SignedIn>
          <div className="user-button-wrap">
            <UserButton appearance={{
            elements: {
              userButtonAvatarBox: "w-10 h-10 min-w-[2.5rem] min-h-[2.5rem]",
              userButtonTrigger: "focus:shadow-none"
            }
          }} />
          </div>
        </SignedIn>
      </div>
    </nav>
  );
}