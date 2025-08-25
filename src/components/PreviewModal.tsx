"use client";
import React from "react";
import type { GalleryItem } from "./Gallery";

type Props = {
  items: GalleryItem[];
  activeId: string | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleFav: (id: string) => void;
};

export default function PreviewModal({ items, activeId, onClose, onPrev, onNext, onToggleFav }: Props) {
  const activeIndex = items.findIndex((i) => i.id === activeId);
  const item = activeIndex >= 0 ? items[activeIndex] : null;

  const [scale, setScale] = React.useState(1);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const dragging = React.useRef(false);
  const last = React.useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [activeId]);

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!item) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "+") setScale((s) => Math.min(10, s + 0.2));
      if (e.key === "-") setScale((s) => Math.max(0.2, s - 0.2));
      if (e.key === "0") {
        setScale(1);
        setOffset({ x: 0, y: 0 });
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose, onPrev, onNext]);

  if (!item) return null;

  return (
    <div className="modal" onClick={onClose}>
      <div className="frame" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose} aria-label="Close">✕</button>

        <div className="topbar">
          {/* Favorite button */}
          <button
            onClick={() => onToggleFav(item.id)}
            title={item.favorite ? "Unfavorite" : "Favorite"}
            aria-label={item.favorite ? "Unfavorite" : "Favorite"}
          >
            <Star filled={item.favorite} />
          </button>

          <button onClick={() => setScale((s) => Math.max(0.2, s - 0.2))}>-</button>
          <div className="badge">Zoom: {(scale * 100).toFixed(0)}%</div>
          <button onClick={() => setScale((s) => Math.min(10, s + 0.2))}>+</button>
          <button onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }); }}>Reset</button>
          <div className="spacer" />
          <div className="badge">{item.name} · {item.width}×{item.height}px</div>
        </div>

        <button className="nav-btn left" onClick={onPrev} aria-label="Previous">‹</button>
        <button className="nav-btn right" onClick={onNext} aria-label="Next">›</button>

        <div
          className="canvas"
          onWheel={(e) => {
            const delta = e.deltaY > 0 ? -0.15 : 0.15;
            setScale((s) => Math.min(10, Math.max(0.2, s + delta)));
          }}
          onMouseDown={(e) => {
            dragging.current = true;
            last.current = { x: e.clientX, y: e.clientY };
          }}
          onMouseMove={(e) => {
            if (!dragging.current) return;
            setOffset((o) => ({
              x: o.x + (e.clientX - last.current.x),
              y: o.y + (e.clientY - last.current.y),
            }));
            last.current = { x: e.clientX, y: e.clientY };
          }}
          onDoubleClick={() => setScale((s) => (s < 2 ? 2 : 1))}
        >
          <img
            className="full"
            src={item.url}
            alt={item.name}
            draggable={false}
            style={{
              width: item.width,
              height: item.height,
              transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${scale})`
            }}
          />
        </div>
      </div>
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
