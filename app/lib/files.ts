import { statSync } from "node:fs";
import path from "node:path";

// All download links point to static files in public. Read their sizes at export time.
export function fileSize(file: string) {
  const { size } = statSync(path.join(process.cwd(), "public", file));
  return size < 1_000_000 ? Math.round(size / 1000) + " KB" : (size / 1_000_000).toFixed(1) + " MB";
}
