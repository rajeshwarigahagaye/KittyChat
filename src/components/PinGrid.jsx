"use client";

import Image from "next/image";
import { Bookmark, BookmarkCheck, ExternalLink, PawPrint } from "lucide-react";
import "./PinGrid.css";

const passthroughImageLoader = ({ src }) => src;

export default function PinGrid({ pins, boards = [], onSave, onRemove, emptyTitle = "No ideas yet", emptyMessage = "Ideas you save will appear here." }) {
  if (!pins.length) {
    return (
      <div className="kitty-pin-empty">
        <PawPrint size={30} aria-hidden="true" />
        <h2>{emptyTitle}</h2>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="kitty-pin-grid">
      {pins.map((pin) => {
        const savedBoardIds = boards.filter((board) => (board.postIds || []).includes(pin.id)).map((board) => board.id);
        const title = pin.title || pin.content?.split("\n")[0] || "A lovely animal moment";
        const description = pin.description ?? pin.content?.split("\n").slice(1).join("\n").trim();

        return (
          <article className="kitty-pin-card" key={pin.id}>
            <div className="kitty-pin-image-wrap">
              {pin.imageUrl ? (
                <Image
                  src={pin.imageUrl}
                  alt={title}
                  fill
                  loader={passthroughImageLoader}
                  unoptimized
                  sizes="(max-width: 600px) 48vw, (max-width: 1000px) 32vw, 22vw"
                  className="kitty-pin-image"
                />
              ) : (
                <div className="kitty-pin-no-image"><PawPrint aria-hidden="true" /><span>{title}</span></div>
              )}
              <div className="kitty-pin-actions">
                {boards.length > 0 && onSave && (
                  <label className="kitty-save-pin">
                    <span>{savedBoardIds.length ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}{savedBoardIds.length ? "Saved" : "Save"}</span>
                    <select
                      aria-label={`Save ${title} to a board`}
                      value=""
                      onChange={(event) => {
                        if (event.target.value) onSave(event.target.value, pin.id);
                      }}
                    >
                      <option value="">{savedBoardIds.length ? "Add/remove board" : "Choose board"}</option>
                      {boards.map((board) => (
                        <option value={board.id} key={board.id}>
                          {savedBoardIds.includes(board.id) ? "✓ " : ""}{board.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {onRemove && (
                  <button type="button" className="kitty-remove-pin" onClick={() => onRemove(pin.id)} aria-label={`Remove ${title} from this board`}>
                    Remove
                  </button>
                )}
                {pin.href && <a className="kitty-open-pin" href={pin.href} target="_blank" rel="noreferrer" aria-label={`Open ${title}`}><ExternalLink size={15} /></a>}
              </div>
            </div>
            <div className="kitty-pin-copy">
              {pin.category && <span className="kitty-pin-category">{pin.category}</span>}
              <h2>{title}</h2>
              {description && <p>{description}</p>}
              {pin.user?.username && <small>Saved by {pin.user.username}</small>}
            </div>
          </article>
        );
      })}
    </div>
  );
}
