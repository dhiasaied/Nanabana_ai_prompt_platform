# NanoBana AI Prompts

## Overview

NanoBana AI Prompts is a modern platform for sharing and exploring AI prompts. Visitors can browse prompts by category, search and filter a prompt library, open a detailed prompt page with use cases and parameters, copy prompts in one click, bookmark favorites, and submit their own prompts to the community. The project is a static front end built with HTML, Tailwind CSS, and JavaScript.

## Project Objectives

- Make high-quality AI prompts easy to discover, understand, and reuse.
- Organize prompts by category (art, coding, writing, marketing) with fast filtering and search.
- Encourage community contributions through a structured submission form.
- Deliver a consistent, elegant interface across every page.

## Features

| Page | File | Description |
|------|------|-------------|
| Home | `home.html` | Hero section, browse-by-category grid, trending prompts, and prompt-engineering highlights. |
| Library | `library.html` | Full prompt library with category filters and live search. |
| Prompt detail | `prompt.html` | Main prompt, use cases, parameters, and related prompts. |
| Submit | `submit.html` | Contribution form with category picker, tags, and visibility toggle. |
| About | `about.html` | Mission, community, future vision, and core principles. |

Interactive behavior in `scripts/app.js` includes:

- One-click copy of prompts with toast notifications.
- Library filtering by category and real-time search.
- Category pickers, tag input, and a visibility toggle on the submission form.
- Bookmarks persisted in the browser with `localStorage`.
- Clickable prompt cards that open the detail page.

## Technologies Used

| Technology | Usage |
|------------|-------|
| HTML5 | Five pages |
| Tailwind CSS (CDN) | Utility-first styling |
| JavaScript (ES6) | Page interactions (`scripts/app.js`) and shared Tailwind theme (`scripts/tailwind-config.js`) |
| Node.js (optional) | Layout synchronization script (`scripts/sync-layout.mjs`) |
| Google Fonts (CDN) | Typography |

## UI/UX Design

- A minimalist, editorial look that keeps attention on the prompts themselves.
- A shared navigation bar with a clear active state and a common footer on every page.
- Card-based prompt listings with category labels for quick scanning.
- Immediate feedback through toasts when copying or bookmarking.

## Project Architecture

```
*.html                      ->  one file per page
scripts/tailwind-config.js  ->  shared Tailwind theme tokens
scripts/app.js              ->  shared interactions for all pages
scripts/sync-layout.mjs     ->  build helper that copies the navigation and footer from home.html into the other pages
```

The site is static; there is no back end.

## Installation

```bash
git clone https://github.com/dhiasaied/Nanabana_ai_prompt_platform.git
cd Nanabana_ai_prompt_platform
```

No dependencies need to be installed.

## Getting Started

Serve the folder locally and open the home page:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/home.html`.

After editing the navigation or footer in `home.html`, propagate the changes to the other pages with Node.js:

```bash
node scripts/sync-layout.mjs
```

## Project Structure

```
Nanabana_ai_prompt_platform/
├── home.html
├── library.html
├── prompt.html
├── submit.html
├── about.html
└── scripts/
    ├── app.js
    ├── tailwind-config.js
    └── sync-layout.mjs
```

## Configuration

Theme colors, fonts, and spacing tokens are defined in `scripts/tailwind-config.js`. An internet connection is required for the Tailwind CDN and Google Fonts.

## Screenshots & Preview

No screenshots are currently included in the repository. Run the project locally as described in [Getting Started](#getting-started) to preview it.

## Video Presentation

No video presentation is currently available for this project.

## Performance & Optimization

- Static pages with a single shared script and theme configuration.
- Client-side filtering and search without page reloads.
- A layout synchronization script that avoids duplicated manual edits across pages.
- For production, the Tailwind CDN should be replaced by a compiled, purged stylesheet.

## Responsive Design

Every page declares a responsive viewport and uses Tailwind responsive utilities (`md:`, `lg:`) to adapt grids, navigation, and typography from mobile to desktop.

## Security

- No data leaves the browser: bookmarks are stored locally with `localStorage`.
- The submission form is front-end only; a production version would need server-side validation and moderation.

## Future Improvements

- Connect the library and submission form to a back end and database.
- Add user accounts so bookmarks sync across devices.
- Add `<title>` and meta description tags to each page for better SEO.
- Add screenshots and a demo video to the repository.

## Author

**Dhia Eddine Saied**

- GitHub: [@dhiasaied](https://github.com/dhiasaied)
- LinkedIn: [saied-dhia](https://www.linkedin.com/in/saied-dhia/)

## License

No license file is currently included in this repository. All rights are reserved by the author unless a license is added.
