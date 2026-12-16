"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { Plus, Search, Sparkles } from "lucide-react";
import { Profile as AnimalCategories } from "../../src/Common/Switcher/ComponentSwitcher";
import { useBoards } from "../../src/context/BoardsContext";
import PinGrid from "../../src/components/PinGrid";
import { apiFetch } from "@/utils/apiFetch";
import "./Explore.css";

const categories = ["All", ...AnimalCategories.map((animal) => animal.name)];

const curatedIdeas = AnimalCategories.map((animal) => ({
  id: `idea-${animal.Component.toLowerCase()}`,
  title: `A little ${animal.name.toLowerCase()} inspiration`,
  description: `A lovely collection of ${animal.name.toLowerCase()} photos from the Kitty community.`,
  category: animal.name,
  imageUrl: animal.imageurl,
}));

export default function Explore() {
  const { user } = useUser();
  const { boards, togglePostInBoard } = useBoards();
  const [posts, setPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const loadPosts = async () => {
      try {
        const response = await apiFetch("/api/posts", { signal: controller.signal });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Ideas could not be loaded.");
        setPosts(Array.isArray(result.posts) ? result.posts : []);
        setError("");
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          console.error("Could not load explore posts:", loadError);
          setError("Community posts could not be loaded. Curated animal ideas are still available.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    loadPosts();
    return () => controller.abort();
  }, []);

  const visibleIdeas = useMemo(() => {
    const allIdeas = [...posts, ...curatedIdeas];
    const search = query.trim().toLowerCase();
    return allIdeas.filter((idea) => {
      const categoryMatches = activeCategory === "All"
        || idea.category?.toLowerCase() === activeCategory.toLowerCase();
      const searchMatches = !search
        || `${idea.title || ""} ${idea.content || ""} ${idea.description || ""} ${idea.category || ""} ${idea.user?.username || ""}`
          .toLowerCase()
          .includes(search);
      return categoryMatches && searchMatches;
    });
  }, [posts, activeCategory, query]);

  return (
    <main className="kitty-explore page">
      <nav className="kitty-category-strip" aria-label="Explore categories">
        {categories.map((category) => (
          <button
            type="button"
            className={activeCategory === category ? "active" : ""}
            aria-pressed={activeCategory === category}
            key={category}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </nav>

      <section className="kitty-explore-hero">
        <div className="kitty-explore-hero-copy">
          <span className="kitty-eyebrow"><Sparkles size={14} /> Explore</span>
          <h1>Find your next favorite</h1>
          <p>Discover animals, photos, and little moments worth saving.</p>
          <form className="kitty-idea-search" role="search" onSubmit={(event) => event.preventDefault()}>
            <Search size={18} aria-hidden="true" />
            <input
              aria-label="Search ideas"
              placeholder="Search ideas and animals"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search">×</button>}
          </form>
        </div>
        <div className="kitty-explore-art" aria-hidden="true">
          {curatedIdeas.slice(0, 3).map((idea) => <img src={idea.imageUrl} alt="" key={idea.id} />)}
        </div>
      </section>

      <div className="kitty-explore-heading">
        <div>
          <h2>{activeCategory === "All" ? "Ideas picked for you" : activeCategory}</h2>
          <p>{visibleIdeas.length} ideas to explore</p>
        </div>
        <Link className="kitty-create-link" href="/create"><Plus size={17} /> Create a post</Link>
      </div>

      {error && <p className="kitty-page-alert" role="status">{error}</p>}
      {isLoading && <p className="kitty-page-loading" role="status">Finding fresh ideas…</p>}
      <PinGrid
        pins={visibleIdeas}
        boards={user ? boards : []}
        onSave={(boardId, postId) => togglePostInBoard(boardId, postId)}
        emptyTitle="No ideas match that search"
        emptyMessage="Try another animal or clear your search to see more."
      />
    </main>
  );
}
