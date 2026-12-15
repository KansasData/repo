// Changes where a navigation bar link points, in every page already in docs/,
// so that you do not have to re-render the whole site after changing the
// navigation bar in _quarto.yml.
//
// Run from the repo root, giving the old and new targets as paths inside docs/:
//   quarto run _admin/update_nav_link.ts curriculum.html curriculum_overview.html
// Add --dry-run at the end to see what would change without changing anything.
//
// Only links inside each page's top navigation bar (<header id="quarto-header">)
// are changed. Links in page content are left alone.

const [oldTarget, newTarget, flag] = Deno.args;
const dryRun = flag === "--dry-run";
if (!oldTarget || !newTarget || oldTarget.startsWith("docs/") || newTarget.startsWith("docs/")) {
  console.error("Usage: quarto run _admin/update_nav_link.ts OLD.html NEW.html [--dry-run]");
  console.error("Give paths inside docs/, e.g. curriculum.html, not docs/curriculum.html.");
  Deno.exit(1);
}
try {
  await Deno.stat(`docs/${newTarget}`);
} catch {
  console.error(`docs/${newTarget} does not exist. Render the new page first.`);
  Deno.exit(1);
}

// Resolve a relative link against the folder of the page it is on.
function resolve(pageDir: string[], href: string): string {
  const parts = [...pageDir];
  for (const piece of href.split("/")) {
    if (piece === "" || piece === ".") continue;
    if (piece === "..") parts.pop();
    else parts.push(piece);
  }
  return parts.join("/");
}

async function* htmlFiles(dir: string): AsyncGenerator<string> {
  for await (const entry of Deno.readDir(dir)) {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory && entry.name !== "site_libs") yield* htmlFiles(path);
    else if (entry.isFile && entry.name.endsWith(".html")) yield path;
  }
}

let pagesChanged = 0;
let linksChanged = 0;
for await (const file of htmlFiles("docs")) {
  const text = await Deno.readTextFile(file);
  const start = text.indexOf('<header id="quarto-header"');
  if (start === -1) continue;
  const end = text.indexOf("</header>", start);
  if (end === -1) continue;

  const pageDir = file.slice("docs/".length).split("/").slice(0, -1);
  let count = 0;
  const header = text.slice(start, end).replace(/href="([^"#?]*)"/g, (whole, href: string) => {
    if (/^[a-z]+:/i.test(href) || !href.endsWith(oldTarget.split("/").pop()!)) return whole;
    if (resolve(pageDir, decodeURI(href)) !== oldTarget) return whole;
    // Keep the same "./" or "../../" prefix, and swap the target.
    const prefix = "../".repeat(pageDir.length) || "./";
    count++;
    return `href="${prefix}${newTarget}"`;
  });
  if (count === 0) continue;
  pagesChanged++;
  linksChanged += count;
  if (!dryRun) await Deno.writeTextFile(file, text.slice(0, start) + header + text.slice(end));
}

console.log(`${dryRun ? "Would change" : "Changed"} ${linksChanged} links in ${pagesChanged} pages.`);
