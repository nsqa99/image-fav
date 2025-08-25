"use client";
import React from "react";

export type GalleryItem = {
  id: string;
  name: string;
  file: File;
  url: string;
  favorite: boolean;
  width: number;
  height: number;
};

type Props = {
  items: GalleryItem[];
  onToggleFav: (id: string) => void;
  onOpen: (id: string) => void;
};

export default function Gallery({ items, onToggleFav, onOpen }: Props) {
  if (!items.length) return null;
  return (
    <div className="grid">
      {items.map((img) => (
        <div className="card" key={img.id} title={img.name}>
          <img src={img.url} alt={img.name} loading="lazy" />
          <button
            className="fav"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFav(img.id);
            }}
            aria-label={img.favorite ? "Unfavorite" : "Favorite"}
            title={img.favorite ? "Unfavorite" : "Favorite"}
          >
            <Star filled={img.favorite} />
          </button>
          <button className="open" onClick={() => onOpen(img.id)}>
            Open
          </button>
        </div>
      ))}
    </div>
  );
}

function Star({ filled }: { filled: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? "#ffd166" : "none"} stroke="#ffd166" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9" />
    </svg>
  );
}
