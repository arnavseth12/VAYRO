# VAYRO

![Vayro Homepage](VAYRO-HOMEPAGE.png)

**Your thoughts, organized in one calm workspace.**

VAYRO is a lightweight, browser-based workspace for writing, organizing notes, and keeping information structured. Create pages and folders, build content with a flexible block editor, connect related pages, and customize the workspace to match your preferences.

VAYRO runs entirely in your browser. It has no account requirement, backend, external dependencies, or package installation. Your workspace is saved locally on your device.

## Features

- **Minimal home page** - Pick up where you left off and quickly access your five most recently updated pages.
- **Pages and folders** - Create pages, organize them into folders, and build a nested workspace.
- **Block editor** - Write and organize content using text, headings, lists, to-do items, quotes, callouts, code blocks, and dividers.
- **Slash commands** - Type `/` in the editor to insert blocks and access formatting options.
- **Keyboard shortcuts** - Use shortcuts such as `-`, `1.`, `[]`, `#`, `##`, `###`, and `>` to quickly create common block types.
- **Page links** - Link pages by typing `[[Page name]]`; VAYRO can open existing pages or create a new linked page.
- **Backlinks** - See other pages that link to the page you're currently viewing.
- **Search and quick actions** - Use `Ctrl + K` or `⌘ + K` to search for pages, create pages or folders, return home, export a backup, and switch themes.
- **Favorites** - Mark important pages for quick access from the sidebar.
- **Drag-and-drop organization** - Move pages and folders within the sidebar, including back to the top level.
- **Custom themes** - Choose from a collection of light, dark, study, and accessibility-focused themes.
- **Typography options** - Switch between sans-serif, serif, monospace, and accessibility-oriented fonts through the available themes.
- **Local backups** - Export your workspace as JSON and import a previous backup.
- **Markdown export** - Export your pages and their content as a Markdown file.

## Screenshots

The homepage screenshot above shows the current VAYRO interface. Additional screenshots will be added as the workspace develops.

## Getting started

VAYRO runs directly in the browser. No package installation, build step, or external dependencies are required.

### Option 1: Open locally

Clone the repository:

```bash
git clone https://github.com/arnavseth12/VAYRO.git
cd VAYRO
```

Open `index.html` in your browser. Make sure the files are kept in the paths referenced by the HTML:

- `css/styles.css`
- `js/scripts.js`

On Windows, you can use `start index.html`. On Linux, use `xdg-open index.html`.

### Option 2: Run a local server

You can also serve the project directory with any simple local HTTP server. For example, if you have Python installed:

```bash
python -m http.server 3000
```

Then visit [http://localhost:3000](http://localhost:3000).

## How data is stored

VAYRO stores workspace content and preferences in your browser using `localStorage`. Pages, folders, editor blocks, favorites, theme preferences, and other workspace settings remain on the current browser and device.

The app does not send your workspace data to a server or sync it between devices. Clearing the browser's site data can remove your locally saved VAYRO workspace.

Use **Settings > Data and backup** to export your workspace as a JSON backup or import an existing one. You can also export your pages as Markdown.

## Project structure

```text
index.html       Main application entry point
css/
  styles.css     Application layout, editor, and responsive styling
js/
  scripts.js     Workspace logic, page management, editor, themes, and local storage
VAYRO-HOMEPAGE.png Homepage screenshot
README.md        Project documentation
LICENSE          Project license
.gitattributes   Git text-file settings
```

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- Browser Local Storage API

VAYRO is designed to stay lightweight, with no frameworks, package installation, or backend required.

## Roadmap

- Refine the page editor and writing experience
- Improve organization and navigation as the workspace grows
- Add more useful workspace customization options
- Expand import and export capabilities
- Add additional interface screenshots as development progresses

## Contributing

Contributions are welcome. Please open an issue to suggest a feature or report a problem before starting significant work.

If you find VAYRO useful, consider giving the repository a star.
