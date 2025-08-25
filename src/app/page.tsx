"use client";
import React from "react";
import Dropzone from "@/components/Dropzone";
import Gallery, { type GalleryItem } from "@/components/Gallery";
import PreviewModal from "@/components/PreviewModal";
import { downloadFavoritesZip } from "@/utils/zip";

type Filter = "all" | "favorites";

export default function Page() {
  const [items, setItems] = React.useState<GalleryItem[]>([]);
  const [filter, setFilter] = React.useState<Filter>("all");
  const [activeId, setActiveId] = React.useState<string | null>(null);

  // React.useEffect(() => {
  //   return () => {
  //     items.forEach((i) => URL.revokeObjectURL(i.url));
  //   };
  // }, [items]);

  function addFiles(files: File[]) {
    const imgs = files.filter((f) => f.type.startsWith("image/"));
    if (!imgs.length) return;

    Promise.all(
      imgs.map(async (file) => {
        const url = URL.createObjectURL(file);
        const dims = await getImageSize(url);
        return {
          id: crypto.randomUUID(),
          name: file.name || "image",
          file,
          url,
          favorite: false,
          width: dims.width,
          height: dims.height,
        } as GalleryItem;
      })
    ).then((newItems) => {
      setItems((prev) => [...newItems, ...prev]); // newest first
    });
  }

  function toggleFav(id: string) {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, favorite: !i.favorite } : i))
    );
  }

  const visible = React.useMemo(
    () => (filter === "favorites" ? items.filter((i) => i.favorite) : items),
    [items, filter]
  );

  function openById(id: string) {
    setActiveId(id);
  }

  function navPrev() {
    if (!activeId) return;
    const idx = visible.findIndex((i) => i.id === activeId);
    const prev = idx <= 0 ? visible.length - 1 : idx - 1;
    setActiveId(visible[prev]?.id ?? null);
  }

  function navNext() {
    if (!activeId) return;
    const idx = visible.findIndex((i) => i.id === activeId);
    const next = idx >= visible.length - 1 ? 0 : idx + 1;
    setActiveId(visible[next]?.id ?? null);
  }

  async function downloadFavs() {
    const favs = items.filter((i) => i.favorite);
    await downloadFavoritesZip(
      favs.map((f) => ({ name: f.name, file: f.file }))
    );

    // Revoke URLs for downloaded favorites
    favs.forEach((f) => URL.revokeObjectURL(f.url));

    // Optionally remove them from state
    setItems((prev) => prev.filter((i) => !i.favorite));
  }

  const favCount = items.filter((i) => i.favorite).length;

  return (
    <div className="container">
      <h1 style={{ marginBottom: 8 }}>Image Favorites</h1>
      <div className="toolbar">
        <div className="filter-tabs" role="tablist" aria-label="Filter">
          <button
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
            role="tab"
            aria-selected={filter === "all"}
          >
            All ({items.length})
          </button>
          <button
            className={filter === "favorites" ? "active" : ""}
            onClick={() => setFilter("favorites")}
            role="tab"
            aria-selected={filter === "favorites"}
          >
            Favorites ({favCount})
          </button>
        </div>

        <div className="spacer" />

        <button onClick={downloadFavs} disabled={favCount === 0} title="Download all favorites as ZIP">
          Download favorites
        </button>

        <button
          onClick={() => {
            items.forEach((i) => URL.revokeObjectURL(i.url));
            setItems([]);
          }}
          disabled={items.length === 0}
        >
          Remove all
        </button>
        {/* <span className="badge">Tip: Open an image, then use ← →, +, −, 0</span> */}
      </div>

      <Dropzone onFiles={addFiles} />

      <Gallery items={visible} onToggleFav={toggleFav} onOpen={openById} />

      <PreviewModal
        items={visible}
        activeId={activeId}
        onClose={() => setActiveId(null)}
        onPrev={navPrev}
        onNext={navNext}
        onToggleFav={(id) => toggleFav(id)}
      />
    </div>
  );
}

function getImageSize(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = reject;
    img.src = url;
  });
}
