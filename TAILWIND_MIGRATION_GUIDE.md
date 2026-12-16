# Tailwind CSS Migration Guide

## Quick Reference: CSS to Tailwind

### Layout & Flexbox
```css
/* CSS */
display: flex;
justify-content: center;
align-items: center;
flex-direction: column;
gap: 1rem;

/* Tailwind */
className="flex justify-center items-center flex-col gap-4"
```

### Spacing
```css
/* CSS */
padding: 1rem;
padding: 1rem 2rem;
margin: 0 auto;

/* Tailwind */
className="p-4"
className="py-4 px-8"
className="mx-auto"
```

### Sizing
```css
/* CSS */
width: 100%;
height: 100vh;
max-width: 768px;

/* Tailwind */
className="w-full"
className="h-screen"
className="max-w-3xl"
```

### Colors & Backgrounds
```css
/* CSS */
background-color: #3b82f6;
color: white;
background-color: rgba(0, 0, 0, 0.5);

/* Tailwind */
className="bg-blue-600"
className="text-white"
className="bg-black/50"
```

### Typography
```css
/* CSS */
font-size: 1.5rem;
font-weight: 600;
text-align: center;
line-height: 1.5;

/* Tailwind */
className="text-2xl"
className="font-semibold"
className="text-center"
className="leading-normal"
```

### Borders & Rounded Corners
```css
/* CSS */
border: 1px solid #e5e7eb;
border-radius: 0.5rem;
border-top: 1px solid #e5e7eb;

/* Tailwind */
className="border border-gray-200"
className="rounded-lg"
className="border-t border-gray-200"
```

### Positioning
```css
/* CSS */
position: relative;
position: absolute;
top: 0;
right: 0;
z-index: 10;

/* Tailwind */
className="relative"
className="absolute"
className="top-0"
className="right-0"
className="z-10"
```

### Hover & Focus States
```css
/* CSS */
button:hover {
  background-color: #2563eb;
}
input:focus {
  outline: none;
  border-color: #3b82f6;
}

/* Tailwind */
className="hover:bg-blue-700"
className="focus:outline-none focus:border-blue-600"
```

### Dark Mode
```css
/* CSS */
@media (prefers-color-scheme: dark) {
  background-color: #18181b;
  color: white;
}

/* Tailwind */
className="bg-white dark:bg-zinc-900 text-black dark:text-white"
```

### Responsive Design
```css
/* CSS */
@media (min-width: 768px) {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
}

/* Tailwind */
className="md:grid md:grid-cols-2"
```

### Transitions & Animations
```css
/* CSS */
transition: all 0.3s ease;
opacity: 0.5;

/* Tailwind */
className="transition-all duration-300 ease-in-out"
className="opacity-50"
```

## Common Patterns

### Card Component
```jsx
// Before
<div style={{
  padding: '1.5rem',
  backgroundColor: 'white',
  borderRadius: '0.5rem',
  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
}}>

// After
<div className="p-6 bg-white rounded-lg shadow-sm">
```

### Button Component
```jsx
// Before
<button style={{
  padding: '0.5rem 1rem',
  backgroundColor: '#3b82f6',
  color: 'white',
  borderRadius: '0.375rem',
  fontWeight: '600'
}}>

// After
<button className="px-4 py-2 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 transition-colors">
```

### Input Field
```jsx
// Before
<input style={{
  width: '100%',
  padding: '0.5rem',
  border: '1px solid #d1d5db',
  borderRadius: '0.375rem'
}} />

// After
<input className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
```

## Migration Strategy

### 1. Start with New Components
Begin using Tailwind for all new components you create.

### 2. Gradually Convert Existing Components
- Pick one component at a time
- Convert inline styles first
- Then convert CSS classes
- Test thoroughly after each conversion

### 3. Keep Both Systems During Transition
Your existing CSS files will continue to work alongside Tailwind.

### 4. Use @apply for Repeated Patterns
If you have repeated Tailwind class combinations, extract them:

```css
/* In your CSS file */
@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 transition-colors;
  }
}
```

## Tips

1. **Use Tailwind IntelliSense**: Install the VS Code extension for autocomplete
2. **Don't Delete Old CSS Yet**: Keep it until you've fully migrated
3. **Use Arbitrary Values**: For one-off values: `className="w-[347px]"`
4. **Combine with CSS Modules**: You can use both if needed
5. **Check the Docs**: [tailwindcss.com/docs](https://tailwindcss.com/docs)

## Spacing Scale Reference

| Class | Value |
|-------|-------|
| p-0   | 0px   |
| p-1   | 0.25rem (4px) |
| p-2   | 0.5rem (8px) |
| p-4   | 1rem (16px) |
| p-6   | 1.5rem (24px) |
| p-8   | 2rem (32px) |
| p-12  | 3rem (48px) |
| p-16  | 4rem (64px) |

## Color Scale Reference

| Color | Shades |
|-------|--------|
| gray  | 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950 |
| blue  | 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950 |
| red   | 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950 |

Example: `bg-blue-600`, `text-gray-400`, `border-red-500`
