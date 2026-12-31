import { copyFile, readdir } from "node:fs/promises";
import path from "node:path";

// Next's static router requests __next.gigs.__PAGE__.txt. On Windows the
// exporter can leave the last segments in subfolders instead of using dots.
if (process.platform === "win32") {
  const root = path.resolve("out");
  for (const file of await readdir(root, { recursive: true })) {
    if (!file.endsWith(".txt")) continue;
    const parts = file.split(path.sep);
    const start = parts.findIndex((part) => part.startsWith("__next."));
    if (start < 0 || start === parts.length - 1) continue;

    const target = path.join(root, ...parts.slice(0, start), parts.slice(start).join("."));
    await copyFile(path.join(root, file), target);
  }
}
