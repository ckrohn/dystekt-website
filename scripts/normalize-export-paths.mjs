import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("out");
const files = await readdir(root, { recursive: true });

// Next's static router requests __next.gigs.__PAGE__.txt. On Windows the
// exporter can leave the last segments in subfolders instead of using dots.
if (process.platform === "win32") {
  for (const file of files) {
    if (!file.endsWith(".txt")) continue;
    const parts = file.split(path.sep);
    const start = parts.findIndex((part) => part.startsWith("__next."));
    if (start < 0 || start === parts.length - 1) continue;

    const target = path.join(root, ...parts.slice(0, start), parts.slice(start).join("."));
    await copyFile(path.join(root, file), target);
  }
}

// GitHub Pages serves /gigs from gigs.html, but /gigs/ needs gigs/index.html.
// Only create aliases for real pages. Unknown paths must still return a 404.
const domain = (await readFile(path.join(root, "CNAME"), "utf8")).trim();
for (const file of files) {
  const route = file.split(path.sep).join("/").replace(/\.html$/, "");
  if (!file.endsWith(".html") || !/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(route)) continue;
  if (path.basename(file) === "index.html" || route === "404") continue;

  const page = await readFile(path.join(root, file), "utf8");
  const canonical = `https://${domain}/${route}`;
  if (!page.includes(`rel="canonical" href="${canonical}"`)) continue;

  const dir = path.join(root, route);
  await mkdir(dir, { recursive: true });
  const robots = page.match(/<meta name="robots"[^>]*>/)?.[0] ?? "";
  await writeFile(path.join(dir, "index.html"), `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Dystekt</title>
${robots}
<link rel="canonical" href="${canonical}">
<script>if (location.search || location.hash) location.replace("/${route}" + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url=/${route}">
</head><body><a href="/${route}">Continue to Dystekt</a></body></html>
`);
}
