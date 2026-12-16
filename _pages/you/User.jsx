"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FaEnvelope, FaMapMarkerAlt } from "react-icons/fa";
import { useUser, SignOutButton } from "@clerk/nextjs";
import { Plus, X } from "lucide-react";
import ActivityBar from "../../src/components/ActivityBar";
import EditableAboutMe from "../../src/components/EditableAboutMe";
import PinGrid from "../../src/components/PinGrid";
import { useBoards } from "../../src/context/BoardsContext";
import { Profile as AnimalCategories } from "../../src/Common/Switcher/ComponentSwitcher";
import { apiFetch } from "@/utils/apiFetch";

const User = () => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { boards, isReady, createBoard, togglePostInBoard } = useBoards();
  const [stats, setStats] = useState({ followers: 0, following: 0, posts: 0 });
  const [profileData, setProfileData] = useState({ bio: "", location: "" });
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("boards");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showBoardForm, setShowBoardForm] = useState(false);
  const [boardName, setBoardName] = useState("");
  const [boardDescription, setBoardDescription] = useState("");
  const [shareStatus, setShareStatus] = useState("");

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const fetchProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const ensureResponse = await apiFetch("/api/user/ensure", { signal: controller.signal });
        if (!ensureResponse.ok) throw new Error("Your Kitty profile could not be loaded.");

        const [statsResponse, postsResponse] = await Promise.all([
          apiFetch("/api/profile/stats", { signal: controller.signal }),
          apiFetch("/api/posts?mine=true", { signal: controller.signal }),
        ]);
        const [statsData, postsData] = await Promise.all([statsResponse.json(), postsResponse.json()]);
        if (!statsResponse.ok) throw new Error(statsData.error || "Profile information could not be loaded.");
        if (!postsResponse.ok) throw new Error(postsData.error || "Your posts could not be loaded.");

        setStats({
          followers: statsData.followers || 0,
          following: statsData.following || 0,
          posts: statsData.posts || 0,
        });
        setProfileData({
          bio: statsData.user?.bio || "",
          location: statsData.user?.location || "",
        });
        setPosts(Array.isArray(postsData.posts) ? postsData.posts : []);
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          console.error("Error fetching profile:", fetchError);
          setError(fetchError instanceof Error ? fetchError.message : "Your profile could not be loaded.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchProfile();
    return () => controller.abort();
  }, [isLoaded, isSignedIn]);

  const staticImages = useMemo(() => new Map(
    AnimalCategories.map((animal) => [`idea-${animal.Component.toLowerCase()}`, animal.imageurl])
  ), []);

  const handleCreateBoard = (event) => {
    event.preventDefault();
    if (!boardName.trim()) return;
    createBoard({ name: boardName, description: boardDescription });
    setBoardName("");
    setBoardDescription("");
    setShowBoardForm(false);
  };

  const shareProfile = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `${user.fullName || user.username || "Kitty creator"}'s profile`, url: window.location.href });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setShareStatus("Profile link copied");
      } else {
        setShareStatus("Sharing is unavailable in this browser.");
      }
    } catch (shareError) {
      if (shareError.name !== "AbortError") setShareStatus("Could not share this profile. Please try again.");
    }
  };

  if (!isLoaded || loading || (isSignedIn && !isReady)) {
    return <div className="kitty-profile-loading" role="status">Loading your saved ideas…</div>;
  }

  if (!isSignedIn) {
    return <section className="kitty-profile-signin"><h1>Your saved ideas</h1><p>Sign in to see your boards, posts, and profile.</p></section>;
  }

  return (
    <main className="profile-container kitty-profile">
      <header className="kitty-saved-profile">
        <div className="kitty-profile-avatar"><img src={user.imageUrl || "/cat_Logo.jpeg"} alt="" /></div>
        <div className="kitty-saved-profile-copy">
          <span className="kitty-profile-eyebrow">Your Kitty profile</span>
          <h1>Your saved ideas</h1>
          <p className="kitty-profile-name">{user.fullName || user.username || "Kitty creator"}</p>
          <p>{stats.followers} followers · {stats.following} following</p>
        </div>
        <div className="kitty-profile-share-action">
          <button className="kitty-profile-share-button" type="button" onClick={shareProfile}>Share profile</button>
          {shareStatus && <span role="status">{shareStatus}</span>}
        </div>
      </header>

      <div className="kitty-profile-tabs" role="tablist" aria-label="Your saved ideas">
        <button type="button" role="tab" aria-selected={activeTab === "pins"} className={activeTab === "pins" ? "active" : ""} onClick={() => setActiveTab("pins")}>Pins <span>{posts.length}</span></button>
        <button type="button" role="tab" aria-selected={activeTab === "boards"} className={activeTab === "boards" ? "active" : ""} onClick={() => setActiveTab("boards")}>Boards <span>{boards.length}</span></button>
      </div>

      <div className="kitty-profile-board-toolbar">
        <span>{activeTab === "boards" ? `${boards.length} boards` : `${posts.length} pins`}</span>
        <button type="button" className="kitty-profile-create-button" onClick={() => setShowBoardForm(true)}><Plus size={16} /> Create board</button>
      </div>

      {error && <p className="kitty-profile-error" role="alert">{error}</p>}

      {activeTab === "boards" ? (
        <div className="kitty-board-grid">
          {boards.map((board) => {
            const boardPosts = (board.postIds || []).map((postId) => posts.find((post) => post.id === postId)).filter(Boolean);
            const firstImage = boardPosts[0]?.imageUrl || staticImages.get(board.postIds?.[0]) || board.coverImage;
            const secondImage = boardPosts[1]?.imageUrl || staticImages.get(board.postIds?.[1]);
            const thirdImage = boardPosts[2]?.imageUrl || staticImages.get(board.postIds?.[2]);
            return (
              <Link className="kitty-board-card" href={`/board/${board.id}`} key={board.id}>
                <div className="kitty-board-cover">
                  {firstImage ? <img src={firstImage} alt="" /> : <span className="kitty-board-empty-cover">Kitty ideas</span>}
                  {secondImage && <img src={secondImage} alt="" />}
                  {thirdImage && <img src={thirdImage} alt="" />}
                  {boardPosts.length === 0 && <span className="kitty-board-count">Start collecting</span>}
                </div>
                <h2>{board.name}</h2>
                <p>{(board.postIds || []).length} {(board.postIds || []).length === 1 ? "Pin" : "Pins"}{board.description ? ` · ${board.description}` : ""}</p>
              </Link>
            );
          })}
          <button type="button" className="kitty-board-create-tile" onClick={() => setShowBoardForm(true)}><Plus size={21} /><span>Create board</span></button>
        </div>
      ) : (
        <PinGrid
          pins={posts}
          boards={boards}
          onSave={(boardId, postId) => togglePostInBoard(boardId, postId)}
          emptyTitle="No pins yet"
          emptyMessage="Create a post or explore the Kitty community to get started."
        />
      )}

      <section className="kitty-profile-details">
        <details>
          <summary>Profile details and activity</summary>
          <div className="kitty-profile-details-grid">
            <section className="kitty-profile-detail-card">
              <EditableAboutMe initialBio={profileData.bio} initialLocation={profileData.location} />
              <div className="kitty-contact-info">
                <h2>Contact information</h2>
                {user.primaryEmailAddress?.emailAddress && <p><FaEnvelope aria-hidden="true" /><a href={`mailto:${encodeURIComponent(user.primaryEmailAddress.emailAddress)}`}>{user.primaryEmailAddress.emailAddress}</a></p>}
                {profileData.location && <p><FaMapMarkerAlt aria-hidden="true" />{profileData.location}</p>}
              </div>
            </section>
            <section className="kitty-profile-detail-card kitty-profile-stats">
              <h2>Quick stats</h2>
              <p><span>Member since</span><strong>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</strong></p>
              <p><span>Total posts</span><strong>{stats.posts}</strong></p>
              <p><span>Connections</span><strong>{stats.followers + stats.following}</strong></p>
              <ActivityBar followers={stats.followers} following={stats.following} posts={stats.posts} />
              <SignOutButton><button className="kitty-profile-signout" type="button">Sign out</button></SignOutButton>
            </section>
          </div>
        </details>
      </section>

      {showBoardForm && (
        <div className="kitty-board-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setShowBoardForm(false)}>
          <form className="kitty-board-modal" onSubmit={handleCreateBoard}>
            <button type="button" className="kitty-board-modal-close" onClick={() => setShowBoardForm(false)} aria-label="Close create board dialog"><X size={20} /></button>
            <span className="kitty-profile-eyebrow">New collection</span>
            <h2>Create a board</h2>
            <label htmlFor="kitty-board-name">Board name<input id="kitty-board-name" autoFocus required maxLength={60} value={boardName} onChange={(event) => setBoardName(event.target.value)} placeholder="Give your board a name" /></label>
            <label htmlFor="kitty-board-description">Description <span>(optional)</span><textarea id="kitty-board-description" maxLength={180} value={boardDescription} onChange={(event) => setBoardDescription(event.target.value)} placeholder="What are you collecting?" /></label>
            <button className="kitty-profile-create-button" type="submit"><Plus size={16} /> Create board</button>
          </form>
        </div>
      )}
    </main>
  );
};

export default User;
