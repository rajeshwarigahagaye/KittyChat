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