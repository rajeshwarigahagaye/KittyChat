"use client";
import { FaHome } from "react-icons/fa";
import { MdOutlineExplore } from "react-icons/md";
import { MdMessage } from "react-icons/md";
import { MdNotifications } from "react-icons/md";
import { IoMdCreate } from "react-icons/io";
import Link from 'next/link';
import Image from "next/image";
import './SideBar.css';
import { useClerk, useUser } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { useToast } from "../../components/ToastProvider";

const iconsData = [
    { name: 'Home', Component: FaHome, path: '/' },
    { name: 'Explore', Component: MdOutlineExplore, path: '/explore' },
    { name: 'Create', Component: IoMdCreate, path: '/create' },
    { name: 'Message', Component: MdMessage, path: '/message' },
    { name: 'Notifications', Component: MdNotifications, path: '/notification' },
    { name: 'User',  path: '/user' }
];

export default function SideBar({ isMobileMenuOpen, onNavigate }) {
    const { isSignedIn, user, isLoaded } = useUser();
    const { openSignIn } = useClerk();
    const { showToast } = useToast();
    const pathname = usePathname();

    const handleNavigation = (event, iconInfo) => {
        onNavigate?.();

        if (!isLoaded) {
            event.preventDefault();
            showToast("Kitty is still checking your sign-in. Please try again.", "info");
            return;
        }

        if (isSignedIn) return;

        event.preventDefault();
        showToast(`Please sign in to open ${iconInfo.name}.`, "info", {
            dedupeKey: `sidebar-sign-in:${iconInfo.path}`,
        });
        openSignIn({ forceRedirectUrl: iconInfo.path });
    };

    return (
        <aside className="sidebar">
            {isMobileMenuOpen && (
                <button
                    type="button"
                    className="sidebar-backdrop"
                    aria-label="Close navigation menu"
                    onClick={onNavigate}
                />
            )}
            <div className={`head${isMobileMenuOpen ? ' is-open' : ''}`}>
                <Link className="logo" href="/" aria-label="Kitty home" onClick={onNavigate}>
                    <Image src="/cat_Logo.jpeg" alt="Kitty" width={104} height={86} priority />
                </Link>
                <nav className="nav1" id="mobile-navigation" aria-label="Main navigation">
                    {iconsData.map((iconInfo) => {
                        return (
                            <Link
                                className="nav-item"
                                href={iconInfo.path}
                                aria-label={iconInfo.name}
                                aria-haspopup={!isLoaded || !isSignedIn ? "dialog" : undefined}
                                aria-current={pathname === iconInfo.path ? "page" : undefined}
                                key={iconInfo.name}
                                onClick={(event) => handleNavigation(event, iconInfo)}
                            >
                                {iconInfo.name === 'User' ? (
                                    <Image
                                        src={user?.imageUrl || "/cat_Logo.jpeg"}
                                        alt="Profile"
                                        className="sidebar-profile-img"
                                        width={38}
                                        height={38}
                                        unoptimized
                                    />
                                ) : (
                                    <iconInfo.Component size={38} aria-hidden="true" />
                                )}
                                <span className="nav-label">{iconInfo.name}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </aside>
    )
}
