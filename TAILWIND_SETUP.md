# Tailwind CSS Setup Guide

## Installation Complete ✅

Tailwind CSS v3.4.1, PostCSS, and Autoprefixer have been installed and configured.

## Installed Packages
- `tailwindcss@3.4.1` - Utility-first CSS framework
- `postcss@8.5.6` - CSS transformation tool
- `autoprefixer@10.4.24` - Adds vendor prefixes automatically

## Configuration Files

### 1. tailwind.config.js
Located at the root of the project. Configured to scan:
- `./app/**/*.{js,ts,jsx,tsx,mdx}` (Next.js app directory)
- `./src/**/*.{js,ts,jsx,tsx,mdx}` (Source files)
- `./components/**/*.{js,ts,jsx,tsx,mdx}` (Components)

Features:
- Dark mode support via `class` strategy
- Custom CSS variables for background and foreground colors

### 2. postcss.config.js
Configured with:
- `tailwindcss` plugin
- `autoprefixer` plugin

### 3. CSS Imports

#### For Next.js (app directory):
`app/globals.css` includes:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

#### For Vite/React (src directory):
`src/index.css` includes:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Import Structure

### Next.js App
```
app/layout.jsx
  └─> imports app/globals.css
       └─> @tailwind directives
       └─> imports src/index.css
       └─> imports other component CSS files
```

### Vite/React App
```
src/main.jsx
  └─> imports src/index.css
       └─> @tailwind directives
```

## Usage Examples

### Using Tailwind Classes
```jsx
// In any component
<div className="flex items-center justify-center h-screen bg-white dark:bg-zinc-950">
  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
    Click me
  </button>
</div>
```

### Dark Mode
Dark mode is configured with `class` strategy. Toggle by adding/removing `dark` class to the `<html>` element:

```jsx
// Toggle dark mode
document.documentElement.classList.toggle('dark');
```

### Custom Colors
Use CSS variables defined in your theme:
```jsx
<div className="bg-background text-foreground">
  Content
</div>
```

## Existing Components Using Tailwind

The following components already use Tailwind classes:
- `src/pages/message/Message.jsx`
- `src/modules/chat/ChatInput.jsx`
- `src/modules/chat/MessageBubble.jsx`
- `src/components/ui/ThemeToggle.jsx`

## Development

### Start Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

## Troubleshooting

### Styles not applying?
1. Ensure the file is included in `tailwind.config.js` content paths
2. Check that CSS imports are in the correct order
3. Restart the development server

### Dark mode not working?
1. Verify `darkMode: 'class'` is in `tailwind.config.js`
2. Check that the `dark` class is being toggled on the `<html>` element
3. Use `dark:` prefix for dark mode styles: `dark:bg-zinc-950`

### Conflicts with existing CSS?
Tailwind's base styles may conflict with existing CSS. You can:
1. Use `@layer` directives to organize custom CSS
2. Use `!important` for specific overrides (use sparingly)
3. Gradually migrate existing CSS to Tailwind utilities

## Resources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Tailwind CSS with Next.js](https://tailwindcss.com/docs/guides/nextjs)
- [Dark Mode Guide](https://tailwindcss.com/docs/dark-mode)
