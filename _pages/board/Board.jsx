"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MoreHorizontal, Plus } from "lucide-react";
import { Profile as AnimalCategories } from "../../src/Common/Switcher/ComponentSwitcher";
import PinGrid from "../../src/components/PinGrid";
import { useBoards } from "../../src/context/BoardsContext";
import { apiFetch } from "@/utils/apiFetch";
import "./Board.css";

export default function Board() {
  const { boardId } = useParams();
  const router = useRouter();
  const { boards, isReady, removePostFromBoard, deleteBoard } = useBoards();
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const board = boards.find((item) => item.id === boardId);

  useEffect(() => {
    const controller = new AbortController();
    const loadPosts = async () => {
      try {
        const response = await apiFetch("/api/posts", { signal: controller.signal });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Board posts could not be loaded.");
        setPosts(Array.isArray(result.posts) ? result.posts : []);
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          console.error("Could not load board posts:", loadError);
          setError("Some saved posts could not be loaded.");
        }
      }
    };
    loadPosts();
    return () => controller.abort();
  }, []);

  const animalIdeas = useMemo(() => AnimalCategories.map((animal) => ({
    id: `idea-${animal.Component.toLowerCase()}`,
    title: `A little ${animal.name.toLowerCase()} inspiration`,
    description: `A lovely collection of ${animal.name.toLowerCase()} photos from the Kitty community.`,
    category: animal.name,
    imageUrl: animal.imageurl,
  })), []);

  const boardPins = useMemo(() => {
    if (!board) return [];
    return (board.postIds || []).map((postId) => (
      posts.find((post) => post.id === postId)
      || animalIdeas.find((idea) => idea.id === postId)
    )).filter(Boolean);
  }, [board, posts, animalIdeas]);

  const handleDeleteBoard = () => {
    if (!window.confirm(`Delete "${board.name}"? The posts themselves will not be deleted.`)) return;
    deleteBoard(board.id);
    router.push("/user");
  };

  if (!isReady) return <div className="kitty-board-page"><p role="status">Loading your board…</p></div>;
  if (!board) {
    return (
      <main className="kitty-board-page">
        <div className="kitty-board-not-found"><h1>Board not found</h1><p>This board may have been removed.</p><Link href="/user">Return to your profile</Link></div>
      </main>
    );
  }

  return (
    <main className="kitty-board-page">
      <Link href="/user" className="kitty-board-back"><ArrowLeft size={16} /> Your saved ideas</Link>
      <header className="kitty-board-detail-header">
        <div>
          <span className="kitty-board-detail-eyebrow">Your board</span>
          <h1>{board.name}</h1>
          <p>{board.description || "A collection of ideas you saved."}</p>
          <span className="kitty-board-detail-count">{boardPins.length} {boardPins.length === 1 ? "Pin" : "Pins"}</span>
        </div>
        <div className="kitty-board-detail-actions">
          <Link className="kitty-board-add-link" href="/explore"><Plus size={16} /> Find ideas</Link>
          <button type="button" className="kitty-board-menu" onClick={handleDeleteBoard} aria-label="Delete board"><MoreHorizontal size={19} /><span>Delete board</span></button>
        </div>
      </header>
      {error && <p className="kitty-page-alert" role="status">{error}</p>}
      <PinGrid
        pins={boardPins}
        boards={boards}
        onRemove={(postId) => removePostFromBoard(board.id, postId)}
        emptyTitle="This board is ready for ideas"
        emptyMessage="Explore the Kitty community and save your favorite moments here."
      />
    </main>
  );
}
