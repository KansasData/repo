---
name: new-project
description: Create the pages for a new Community Data Lab (CDL) project on the KDSC website, with a main project page, an optional dataset page, and an optional class plan page, all named and cross-linked correctly. Also use it to add a dataset page or class plan to a project that already exists.
argument-hint: "[path to proposal PDF, and any details you have]"
---

# New CDL project

Create the source files, let the user review them, render them, and check them.
The user likes to see and control what happens: stop at each STOP below. Never
commit or push unless the user asks.

User's input: $ARGUMENTS

## Naming rule

One project has one NAME, used exactly the same way, including capitals, in
every file:

| File | Path |
|---|---|
| Project page (required) | `project/projects/project_NAME.qmd` |
| Project description PDF | `project/projects/PD_NAME.pdf` |
| Dataset page (optional) | `project/datasets/data_NAME.qmd` |
| Class plan (optional) | `project/classplan/class_NAME.qmd` |

`project_listing.ejs` builds the Dataset and Class Plan buttons on the Community
Data Lab page from the project's file name, so a mismatch breaks them.

NAME uses words joined by underscores: no spaces, no punctuation, no `PD_`
prefix. Example: `Rural_Cost_Of_Living_Index`. Some older pages break this rule;
do not copy their names.

**Links to pages that do not exist are intentional.** Always keep the dataset
and class plan buttons. If a page is missing, visitors get the site's "Coming
Soon!" 404 page, which is what the user wants. Do not remove these links, report
them as errors, or create empty pages to fill them. The PDF is different: a
missing PDF is worth mentioning.

## Steps

### 1. Gather the details

Run `git status --short` first. If there are unrelated uncommitted changes,
mention them so they do not get mixed in.

If there is a proposal PDF, read it all. The user's own details always win:
use what they give exactly as given, and suggest a value only for what they
leave out. Work out:

- title, year, and partner: usually supplied by the user. Otherwise take them
  from the PDF.
- NAME: derived from the title, kept short.
- partner's website: if you cannot confirm it from the user, the PDF, or an
  existing project page, ask. Do not guess a web address.
- data category: choose from the values already in use, because they fill the
  filter menus on the Community Data Lab page. List them with
  `grep -hA1 '^datacategory' project/projects/*.qmd`. A comma separates two
  values in the filters.
- data type: the user should supply it. If they do not, suggest one from
  `grep -h '^datatype' project/projects/*.qmd` and mark it as a guess.
- keywords: one quoted, comma-separated string. Some partners supply keywords
  on a submission form; if the user gives them, use them as given. Otherwise
  suggest 3 to 6.
- "community" or "technology", for the line "a key ___ challenge"
- description: one paragraph in plain language for the public, based only on the
  source material. If the user supplies a description, use their wording.
- dataset: is there one, and is it a download, a link, or on request?
- class plan: is there a relevant module in `module/`?

Check that no file already uses NAME. The PDF will be public, so tell the user
if it contains anything that looks private, such as personal contact details,
budgets, or confidentiality notes.

**STOP.** Show the details in a short list, marking which ones you suggested
so the user can edit or add to them, and list the files you will create. Ask about anything missing. Wait for approval.

### 2. Create the files

**Project page.** Copy `templates/project.qmd` (next to this file) to its path
and replace every `@@...@@` marker. The partner name appears through
`{{< meta partner >}}`, so leave those shortcodes alone.
- No partner website: remove the `<a>` tag but keep `{{< meta partner >}}`.
- No outside partner (a KDSC project): remove the whole
  `<p class="subtitle">...</p>`.
- Leave the empty "Key Findings & Results" section, unless there are results.

**PDF.** Copy it to `project/projects/PD_NAME.pdf`. If the original is already
in the repo under another name, rename it instead. Do this before rendering:
Quarto copies the PDF to `docs/` only if the link works at that time.

**Dataset page**, if there is something to say. Copy `templates/data.qmd` and
replace the markers. It is set up for "contact KDSC for access". Otherwise,
replace the request button and the "About the Data" text:
- Link: see `project/datasets/data_Groundwater_Management_Districts_Water_Use.qmd`
- Files to download: put them in `project/datasets/NAME/`; see
  `project/datasets/data_Boil_Water_Advisories.qmd`. Confirm with the user that
  the files may be public. Warn about files over 50 MB; GitHub rejects files
  over 100 MB.

**Class plan**, if there is a relevant module. Copy
`project/classplan/class_template.qmd`, replace `TITLE` in the two links with
NAME, and fill in a card for each module. Take the author, tool, and description
from the module's own `.qmd`, and link to it as
`../../module/module_FOLDER/FILE.html`. See
`project/classplan/class_SurfaceWaterDrinkingWater.qmd`. The "Class Plan Guide"
section of the template is placeholder text: remove it unless the user provides
the content. Ask about audience and time if they are not known.

Then check that no markers or placeholders are left:
`grep -nE '@@|TITLE|Module Title|Author Name' <new files>`

**STOP.** Link to the new files and ask the user to review or edit them. Wait
until they say to render. Reread any file they may have edited.

### 3. Render

Find Quarto. Use `quarto` if it is on the PATH, otherwise RStudio's copy:
- Linux: `/usr/lib/rstudio/resources/app/bin/quarto/bin/quarto`
- Mac: `/Applications/RStudio.app/Contents/Resources/app/quarto/bin/quarto`
- Windows: `C:\Program Files\RStudio\resources\app\bin\quarto\bin\quarto.exe`

Render these one at a time, from the repo root:
1. each new file, for example `quarto render project/projects/project_NAME.qmd`
2. `quarto render project.qmd`, if there is a new project page. This adds its
   card to the Community Data Lab page; rendering the new page alone may not.

**NEVER run `quarto render` without a file name.** It renders the whole site and
can break working pages.

### 4. Check

- `docs/` has an `.html` file for each new `.qmd`, plus the PDF and any data files.
- `docs/project.html` has the new card, and no existing cards were lost.
- In the new pages, the project, dataset, class plan, and PDF links all use NAME.
- `git status --short` shows only the new files and the shared files Quarto
  updates (`project.html`, `dataset.html`, `listings.json`, `search.json`,
  `sitemap.xml`).
  Report anything else.

### 5. Hand over

**STOP.** Say what was created, which buttons will show "Coming Soon!" for now,
and anything left to fill in. Give the commands to publish, listing the actual
files. Remind the user that pushing to `main` publishes the site.

## Adding a dataset page or class plan later

Use the NAME that the project page's links already use, then follow the same
steps for just the new file. The project page does not need to change or be
rendered again. If an older project's links do not match its file name, point
that out and ask before fixing it.
