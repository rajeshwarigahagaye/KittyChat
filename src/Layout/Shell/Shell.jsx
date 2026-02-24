"use client";
import React from "react";
import TopNav from "../TopNav/TopNav";
import SideBar from "../SideBar/SideBar";
import "geist/font/sans"; 
import './Shell.css';
import { usePathname } from 'next/navigation';

export default function Shell({ children }) {
  const pathname = usePathname();

  // List of routes where you want to HIDE the TopNav
  const hideTopNavRoutes = ["/message"];
  const shouldShowTopNav = !hideTopNavRoutes.includes(pathname);
  return (
    <div className="shell-container">
      {/* TopNav usually sits at the top */}
     {shouldShowTopNav && <TopNav />}
      
      <div className="flex-body"> 
        {/* SideBar and Content Area usually sit side-by-side */}
        <SideBar />
        <main className="content-area">
          {children}
        </main>
      </div>
    </div>
  );
}