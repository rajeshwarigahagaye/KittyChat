"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useToast } from "../components/ToastProvider";
import { logClientError } from "../utils/errorHandling";

const BoardContext = createContext(null);
const STORAGE_PREFIX = "kitty-saved-boards";

const starterBoards = [
  {
    id: "board-cat-inspiration",
    name: "Cats to love",
    description: "Little moments with our favorite cats.",
    coverImage: "https://i.pinimg.com/736x/c8/b0/63/c8b0634f1b51a767d5a239b41b9f8bb8.jpg",
    postIds: [],
    createdAt: "2026-10-28T12:00:00.000Z",
  },
  {
    id: "board-pet-inspiration",
    name: "Pet inspiration",
    description: "Ideas, photos, and friends from the animal world.",
    coverImage: "https://i.pinimg.com/736x/a2/c0/c5/a2c0c5f1a72f34612100fee03eee4740.jpg",
    postIds: [],
    createdAt: "2026-10-29T12:00:00.000Z",
  },
];

const storageKey = (userId) => `${STORAGE_PREFIX}:${userId}`;

export function BoardsProvider({ children }) {
  const { user, isLoaded } = useUser();
  const { showToast } = useToast();
  const [boards, setBoards] = useState([]);
  const [loadedUserId, setLoadedUserId] = useState(null);

  useEffect(() => {
    if (!isLoaded) return;
    if (!user?.id) {
      setBoards([]);
      setLoadedUserId(null);
      return;
    }

    try {
      const saved = window.localStorage.getItem(storageKey(user.id));
      const parsed = saved ? JSON.parse(saved) : starterBoards;
      setBoards(Array.isArray(parsed) ? parsed : starterBoards);
    } catch (error) {
      logClientError("SAVED_BOARDS_LOAD_FAILED", error);
      setBoards(starterBoards);
      showToast("Saved boards could not be loaded. Temporary starter boards are shown.", "error");
    } finally {
      setLoadedUserId(user.id);
    }
  }, [isLoaded, showToast, user?.id]);

  useEffect(() => {
    if (!user?.id || loadedUserId !== user.id) return;
    try {
      window.localStorage.setItem(storageKey(user.id), JSON.stringify(boards));
    } catch (error) {
      logClientError("SAVED_BOARDS_SAVE_FAILED", error);
      showToast("Changes to your boards could not be saved on this device.", "error");
    }
  }, [boards, loadedUserId, showToast, user?.id]);

  const createBoard = useCallback(({ name, description = "" }) => {
    const board = {
      id: `board-${globalThis.crypto?.randomUUID?.() || Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      coverImage: "",
      postIds: [],
      createdAt: new Date().toISOString(),
    };
    setBoards((current) => [board, ...current]);
    return board.id;
  }, []);

  const togglePostInBoard = useCallback((boardId, postId) => {
    setBoards((current) => current.map((board) => {
      if (board.id !== boardId) return board;
      const postIds = board.postIds || [];
      return {
        ...board,
        postIds: postIds.includes(postId)
          ? postIds.filter((id) => id !== postId)
          : [...postIds, postId],
      };
    }));
  }, []);

  const removePostFromBoard = useCallback((boardId, postId) => {
    setBoards((current) => current.map((board) => (
      board.id === boardId
        ? { ...board, postIds: (board.postIds || []).filter((id) => id !== postId) }
        : board
    )));
  }, []);

  const deleteBoard = useCallback((boardId) => {
    setBoards((current) => current.filter((board) => board.id !== boardId));
  }, []);

  return (
    <BoardContext.Provider value={{
      boards: isLoaded && user?.id && loadedUserId === user.id ? boards : [],
      isReady: Boolean(user?.id && loadedUserId === user.id),
      createBoard,
      togglePostInBoard,
      removePostFromBoard,
      deleteBoard,
    }}>
      {children}
    </BoardContext.Provider>
  );
}

export function useBoards() {
  const context = useContext(BoardContext);
  if (!context) throw new Error("useBoards must be used within BoardsProvider");
  return context;
}
