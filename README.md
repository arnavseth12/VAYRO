# Luma

![Homepage image](homepage.png)

A calm daily planner: Today, day and week planner, quick capture, habits and routines, goals, life areas and weekly reset. It starts simple; switch on notes, goals, life areas or classes in Settings > Customize. Pick templates on the Community page.

## Quick start

Luma has no packages to install. You only need [Node.js](https://nodejs.org) 18 or newer. From the folder that contains this README, run:

```bash
node server/server.js
```

Then open http://127.0.0.1:3000 in your browser.

## Run it
- Quickest: double-click `index.html`.
- With remote save: install Node.js, run `node server/server.js` in this folder, open http://127.0.0.1:3000,
  then Settings > Remote save > Turn on remote save.

## Daily page
A typewriter for writing about your day. There is no delete or paste. Sound can be turned off.
Saved pages appear in the gallery. Photos are stored in this browser (IndexedDB): they are included in
JSON backups but are **not** copied by remote save.

## Admin and test mode
Open **Settings > Admin** (or open `index.html#admin`) and create a login. There is no default password.
Test mode lets you try onboarding, any setup step or sample data without saving or syncing anything.
The login is stored only in this browser and is not real security: it does not protect or encrypt your data.

## Remote save
Notes save in the browser first, then copy to the server about 2 seconds later.
There are no accounts yet; a random sync code identifies your workspace. Treat it like a password.

By default the server only accepts connections from the same computer. To reach it from other devices,
host it somewhere with HTTPS and a disk that persists, and set `HOST=0.0.0.0`.
Never send the sync code over plain http across a network. Data is stored unencrypted in `server/data/`.

Settings: `PORT`, `HOST`, `LUMA_DATA`, `LUMA_MAX_WORKSPACES` (default 5; anyone who can reach the
server can create a workspace until the limit is reached). This is a personal-use server, not ready for public sign-ups.

When accounts are added: replace the sync code in `script.js` (`request`) and `server/server.js` (`api`).

## Folders
- `script.js` remote saving
- `assets/typewriter/` typewriter picture layers (key positions are in `js/data/typewriter-layout.js`)
- `css/` styles
- `js/core/` data and helpers
- `js/admin/` local admin login and test mode
- `js/data/` themes and templates (add a template here)
- `js/editor/` block editor and slash commands
- `js/features/` planner, sections, goals, routines, classes, backup
- `js/views/` screens (today, inbox, week, habits, reset...)
- `js/ui/` theme, sidebar, search
- `js/onboarding/` setup steps
- `server/` sync server

## Seeing an old version?
The bottom of the sidebar should say **Luma 2.0**. If not, stop the old server (Ctrl+C), start it again from inside this `luma` folder, and hard-refresh (Ctrl+Shift+R, or Cmd+Shift+R on a Mac).
If you copied files into your own layout, copy everything, including `assets/typewriter/`.
