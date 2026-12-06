# Obsyde

Obsyde is a responsive personal portfolio built with HTML, CSS, and vanilla JavaScript. It features an OS-inspired interface for exploring projects, skills, partners, blog posts, and site updates.

## Features

- Responsive portfolio pages for the home page, about, projects, skills, partners, and contact.
- Search across site content, with the index stored in JSON.
- Interactive project and partner content loaded from JSON files.
- Theme and interface settings, animated hero text, and interactive code samples.
- Blog, feedback, update catalogue, privacy, and terms pages.
- Locally hosted fonts and images.

## Run locally

Serve the project root over HTTP so the pages can load their JavaScript and JSON data:

```powershell
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in a browser. Stop the server with `Ctrl+C`.

There is no package installation or build step. The site uses Font Awesome from its CDN, so its icons require an internet connection.

## Project structure

```text
.
├── index.html              # Home page
├── 404.html                # Not-found page
├── assets/
│   ├── css/                # Shared and page-specific styles
│   ├── fonts/              # Local font files
│   ├── images/             # Portfolio images, icons, and thumbnails
│   └── js/main.js          # Shared interactions and dynamic content
├── data/                   # JSON data for projects, partners, skills, search, and updates
└── pages/                  # About, contact, projects, explore, and system pages
```

## Content

Update the JSON files in `data/` to change the corresponding dynamic content. Edit the HTML files in `pages/` for page content, and the shared styles and interactions in `assets/css/` and `assets/js/main.js`.
