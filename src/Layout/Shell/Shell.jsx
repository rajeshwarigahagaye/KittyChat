"use client";
import React from "react";
import TopNav from "../TopNav/TopNav";
import SideBar from "../SideBar/SideBar";
import "geist/font/sans"; 
import './Shell.css';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from "react";
import { BoardsProvider } from "../../context/BoardsContext";
import ToastProvider from "../../components/ToastProvider";
import GlobalErrorBoundary from "../../components/GlobalErrorBoundary";
import GlobalErrorHandlers from "../../components/GlobalErrorHandlers";
import Image from "next/image";
import { Cat, LockKeyhole, MessageCircle, UsersRound } from "lucide-react";

export default function Shell({ children }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isMessagePage = pathname === "/message" || pathname.startsWith("/chat/");

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  return (
    <ToastProvider>
      <GlobalErrorHandlers />
      <GlobalErrorBoundary key={pathname}>
        <div className="shell-container">
          <aside className="brand-panel" aria-label="About Kitty World">
            <div className="brand-panel-heading">
              <Image src="/cat_Logo.jpeg" alt="" width={76} height={76} priority />
              <div className="brand-panel-name">
                <span>Kitty</span>
                <span>World</span>
              </div>
            </div>
            <p className="brand-panel-tagline">Chat · Connect · Make Friends <span aria-hidden="true">♡</span></p>
            <div className="brand-panel-features">
              <div className="brand-feature">
                <span className="brand-feature-icon"><MessageCircle size={22} aria-hidden="true" /></span>
                <div><h2>Real-time Chat</h2><p>Talk instantly with others</p></div>
              </div>
              <div className="brand-feature">
                <span className="brand-feature-icon"><UsersRound size={22} aria-hidden="true" /></span>
                <div><h2>Fun Communities</h2><p>Explore different groups</p></div>
              </div>
              <div className="brand-feature">
                <span className="brand-feature-icon"><Cat size={22} aria-hidden="true" /></span>
                <div><h2>Adorable UI</h2><p>A charming cat-themed design</p></div>
              </div>
              <div className="brand-feature">
                <span className="brand-feature-icon"><LockKeyhole size={22} aria-hidden="true" /></span>
                <div><h2>Secure &amp; Private</h2><p>Your chats, your space</p></div>
              </div>
            </div>
          </aside>
          <TopNav
            isMenuOpen={isMobileMenuOpen}
            onMenuToggle={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
          />
          <div className={`flex-body${isMessagePage ? " message-body" : ""}`}>
            <SideBar
              isMobileMenuOpen={isMobileMenuOpen}
              onNavigate={() => setIsMobileMenuOpen(false)}
            />
            <main className={`content-area${isMessagePage ? " message-content-area" : ""}`}>
              <BoardsProvider>{children}</BoardsProvider>
            </main>
          </div>
        </div>
      </GlobalErrorBoundary>
    </ToastProvider>
  );
}