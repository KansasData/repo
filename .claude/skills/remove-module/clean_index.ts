// Removes a deleted page from docs/search.json and docs/sitemap.xml.
// Run from the repo root:
//   quarto run .claude/skills/remove-module/clean_index.ts module/module_workshop/example.html
const page = Deno.args[0];
if (!page || !page.endsWith(".html") || page.startsWith("docs/")) {
  console.error("Give the page's path inside docs/, e.g. module/module_workshop/example.html");
  Deno.exit(1);
}
try {
  await Deno.stat(`docs/${page}`);
  console.error(`docs/${page} still exists. Delete it first.`);
  Deno.exit(1);
} catch (e) {
  if (!(e instanceof Deno.errors.NotFound)) throw e;
}

const searchText = await Deno.readTextFile("docs/search.json");
const entries = JSON.parse(searchText);
const kept = entries.filter((e: { href: string }) => e.href.split("#")[0] !== page);
if (kept.length !== entries.length) {
  const end = searchText.endsWith("\n") ? "\n" : "";
  await Deno.writeTextFile("docs/search.json", JSON.stringify(kept, null, 2) + end);
}

const sitemap = await Deno.readTextFile("docs/sitemap.xml");
let removed = 0;
const cleaned = sitemap.replace(/[ \t]*<url>[\s\S]*?<\/url>\r?\n?/g, (block) => {
  const loc = block.match(/<loc>([^<]*)<\/loc>/)?.[1] ?? "";
  const path = decodeURI(loc).replace(/^https?:\/\/[^/]+\//, "");
  if (path !== page) return block;
  removed++;
  return "";
});
if (removed) await Deno.writeTextFile("docs/sitemap.xml", cleaned);

console.log(`search.json: removed ${entries.length - kept.length} entries`);
console.log(`sitemap.xml: removed ${removed} entries`);
