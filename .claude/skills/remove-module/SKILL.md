---
name: remove-module
description: Remove an educational module page from the KDSC website completely, including its rendered page in docs/, its listing entries, search results, and sitemap entry. Use when the user wants to delete or take down a module page.
argument-hint: "[module file name]"
---

# Remove a module page

Deleting the `.qmd` is not enough: everything in `docs/` is published, and other
pages still point to the removed one. Never commit or push unless the user asks.

Module to remove: $ARGUMENTS

Below, FOLDER is `module_workshop`, `module_lecture`, or `module_tutorial`, and
FILE is the file name without its extension.

### 1. Find everything

Run `git status --short`. If there are unrelated uncommitted changes, stop and
ask the user to commit or set them aside first.

Find the module, then every mention of it:
- files: `module/FOLDER/FILE.qmd`, `docs/module/FOLDER/FILE.html`
- files only this module uses, such as images, PDFs, or a `FILE_files` folder,
  in both `module/` and `docs/`
- mentions: search all `.qmd`, `.html`, `.json`, and `.xml` files for `FILE`

Pay attention to class plans in `project/classplan/` that link to the module.
Removing the module leaves a dead link there, so ask what to do with them.

**STOP.** List what will be deleted and what else will change. Wait for approval.

### 2. Remove it

**Shortcut.** If the latest commit added this module and did nothing else (check
`git show --stat HEAD` and its diff), offer to undo that commit with
`git revert --no-edit HEAD`. This makes a commit, so get the user's agreement.
It cleans up everything; skip to step 3.

**Otherwise:**

1. Delete the files from step 1.
2. Render these one at a time, from the repo root. Use `quarto` if it is on the
   PATH, otherwise RStudio's copy (paths are in `Instructions_For_Site_Admin.txt`).
   **NEVER run `quarto render` without a file name**; it renders the whole site.
   - `curriculum.qmd`
   - `module.qmd`
   - `module/FOLDER.qmd`
3. Rendering does not clean the search index or sitemap. Run the script next to
   this file, from the repo root:
   `quarto run .claude/skills/remove-module/clean_index.ts module/FOLDER/FILE.html`

### 3. Check

Search the repo for `FILE` again, ignoring `.git`, `.quarto`, and `.Rproj.user`.
Nothing should be left. Check `git status --short` for unexpected changes.

**STOP.** Say what was removed and give the commands to publish. The page stays
on the live site until the user commits and pushes.
