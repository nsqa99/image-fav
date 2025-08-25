import JSZip from "jszip";

export async function downloadFavoritesZip(
  files: { name: string; file: File }[],
  zipName = "favorites.zip"
) {
  if (!files.length) return;
  const zip = new JSZip();
  const folder = zip.folder("favorites");
  if (!folder) return;

  for (const f of files) {
    const ab = await f.file.arrayBuffer();
    folder.file(safeName(f.name), ab);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = zipName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function safeName(name: string) {
  return name.replace(/[^\w.\-]+/g, "_");
}
