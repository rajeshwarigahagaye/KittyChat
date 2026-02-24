"use client";
import { FaHome } from "react-icons/fa";
import { MdOutlineExplore } from "react-icons/md";
import { MdMessage } from "react-icons/md";
import { MdNotifications } from "react-icons/md";
import { IoMdCreate } from "react-icons/io";
import Link from 'next/link';
import './SideBar.css';
import { useUser } from "@clerk/nextjs";

import React, { useState } from "react";
const iconsData = [
    { name: 'Home', Component: FaHome, path: '/home' },
    { name: 'Explore', Component: MdOutlineExplore, path: '/explore' },
    { name: 'Create', Component: IoMdCreate, path: '/create' },
    { name: 'Message', Component: MdMessage, path: '/message' },
    { name: 'Notifications', Component: MdNotifications, path: '/notification' },
    { name: 'User',  path: '/user', protected: true }


];

export default function SideBar() {
    const { isSignedIn, user, isLoaded } = useUser(); 

    
    if (!isLoaded) return null;


    return (
        <>

            <div className="sidebar">
                <div className='head'>
                    <div className="logo">
                        <img src="/cat_Logo.jpeg" alt="kitty" />
                    </div>
                   <div className="nav1">
                    {iconsData.map((iconInfo) => {
                        // 3. Logic: Hide protected icons if NOT signed in
                        if (iconInfo.protected && !isSignedIn) return null;

                        return (
                            <div id="nav" key={iconInfo.name}>
                                <Link href={iconInfo.path} aria-label={iconInfo.name}>
                                    {iconInfo.name === 'User' ? (
                                        <img 
                                            src={user?.imageUrl} 
                                            alt="Profile" 
                                            className="sidebar-profile-img"
                                        />
                                    ) : (
                                        <iconInfo.Component size={38} />
                                    )}
                                </Link>
                            </div>
                        );
                    })}
                </div>

                </div>

            </div>
        </>
    )
}
