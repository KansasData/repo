---
name: remove-page
description: Remove a module page or a Community Data Lab project from the KDSC website completely, including the rendered pages in docs/, listing cards, search entries, and sitemap entries. Use when the user wants to delete or take down a module or project page.
argument-hint: "[module or project file name]"
---

# Remove a module or project page

Deleting the `.qmd` is not enough: everything in `docs/` is published, and other
pages, the site search, and the sitemap still point to the removed page. Never
commit or push unless the user asks.

Page to remove: $ARGUMENTS
(If this shows `$ARGUMENTS` literally or is empty, use the user's message.)

### 1. Find everything

Run `git status --short`. If there are unrelated uncommitted changes, stop and
ask the user to commit or set them aside first.

**Module**: `module/FOLDER/FILE.qmd`, where FOLDER is `module_workshop`,
`module_lecture`, `module_tutorial`, or `module_assignment`. Also find files only this module uses,
such as images, PDFs, or a `FILE_files` folder.

**Project**: one NAME is shared by up to four files, each with its own copy in
`docs/` (see the `new-project` skill):
- `project/projects/project_NAME.qmd`
- its PDF: the file the page's "Original Proposal" button links to, usually
  `PD_NAME.pdf`. Make sure no other project page links to the same PDF.
- `project/datasets/data_NAME.qmd`, plus any `project/datasets/NAME/` folder
- `project/classplan/class_NAME.qmd`

Ask whether the user wants to remove the whole project or only one of its
pages. Removing only the dataset page or class plan is fine: the project's
button then shows the "Coming Soon!" page.

For each file, include its rendered copy in `docs/`. Then search all `.qmd`,
`.html`, `.json`, and `.xml` files for FILE or NAME to find every mention. Pay
attention to links from pages that are staying. For example, class plans in
`project/classplan/` link to modules. Ask what to do about each of these.

**STOP.** List what will be deleted and what else will change. Wait for approval.

### 2. Remove it

**Shortcut.** If the latest commit added this page and did nothing else (check
`git show --stat HEAD` and its diff), offer to undo that commit with
`git revert --no-edit HEAD`. This makes a commit, so get the user's agreement.
It cleans up everything; skip to step 3.

**Otherwise:**

1. Delete the files from step 1 with `git rm`, in both places.
2. Render the listing pages that showed the page, one at a time, from the repo
   root. Use `quarto` if it is on the PATH, otherwise RStudio's copy (paths are
   in `Instructions_For_Site_Admin.txt`).
   **NEVER run `quarto render` without a file name**; it renders the whole site.
   - Module: `curriculum.qmd`, `module.qmd`, and `module/FOLDER.qmd` if it
     exists (`module_assignment` has none)
   - Project page: `project.qmd`
   - Dataset page: `dataset.qmd`
3. Rendering does not clean the search index or sitemap. For each deleted
   `.html` page, run this script from the repo root, with the page's path
   inside `docs/`:
   `quarto run _admin/clean_index.ts project/projects/project_NAME.html`

### 3. Check

Search the repo again for FILE or NAME, ignoring `.git`, `.quarto`, and
`.Rproj.user`. Nothing should be left, except links the user chose to keep.
Check `git status --short` for unexpected changes.

**STOP.** Say what was removed and give the commands to publish. The page stays
on the live site until the user commits and pushes.
