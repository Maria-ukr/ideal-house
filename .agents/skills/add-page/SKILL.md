---
name: add-page
description: Create and add a new page to the website. Use when asked to create a new website page, add a route, or implement a new page with navigation and data.json integration.
---

# Add New Page

Create a new page following the existing project architecture, coding conventions, and design patterns.

## Workflow

### 1. Analyze the project

Before making changes:

- Inspect the existing page structure and identify similar pages.
- Locate `data.json` and understand its existing structure.
- Locate the Header component and understand how navigation is implemented.
- Check existing components, styles, and image assets.
- Follow existing project conventions instead of introducing new patterns.

### 2. Create the page

- Create a new folder using the requested page slug.
- Create `page.tsx` inside that folder.
- Follow the structure and conventions of existing pages.
- Use `"use client"` only when client-side functionality is required, unless the existing project explicitly requires it.
- The main element must have the following class:

  `flex min-h-screen flex-col items-center justify-between p-24`

- Include an `<h1>` with the page title and Lorem Ipsum placeholder content inside `<main>`.

### 3. Update data.json

Add a new page entry with the following properties:

- `link`
- `title`
- `category`
- `subtitle`
- `bgImage`
- `slogan`

Requirements:

- Follow the existing JSON structure and property types.
- Use Lorem Ipsum for placeholder text.
- Use an appropriate image from Unsplash for `bgImage`.
- Do not modify or remove existing entries.
- Read `references/data-schema.md` if additional schema guidance is needed.

### 4. Update navigation

- Add the new page to the existing Header navigation.
- Follow the existing navigation structure and styling.

### 5. Verify changes

- Check that the new page follows the existing project conventions.
- Validate JSON syntax in `data.json`.
- Check imports and TypeScript errors.
- Verify that the navigation points to the correct route.
- Run the relevant project checks if available.

### 6. Git restrictions

- Do NOT run `git add`, `git commit`, or `git push`.
- Do NOT stage any files.
- Leave all modifications in the working directory for manual review.