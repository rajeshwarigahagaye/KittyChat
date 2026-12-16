# Using Tailwind CSS with Regular CSS Files

## Good News! 🎉

Your current setup already supports using both Tailwind CSS and regular CSS files together. They work seamlessly side by side.

## How It Works

### Current Import Structure

```
app/globals.css
├── @tailwind base;
├── @tailwind components;
├── @tailwind utilities;
├── @import "../src/index.css";
├── @import "../src/App.css";
├── @import "../src/Layout/TopNav/TopNav.css";
├── @import "../src/Layout/SideBar/SideBar.css";
└── ... (all your other CSS files)
```

All your existing CSS files are imported AFTER the Tailwind directives, which means:
- ✅ Tailwind utilities are available everywhere
- ✅ Your custom CSS still works
- ✅ Your custom CSS can override Tailwind if needed
- ✅ You can use both in the same component

## Usage Examples

### 1. Using Both in the Same Component

```jsx
// Component with both Tailwind and custom CSS
import './MyComponent.css';

export default function MyComponent() {
  return (
    <div className="flex items-center custom-container">
      {/* 'flex items-center' = Tailwind */}
      {/* 'custom-container' = Your CSS file */}
      
      <button className="btn-primary hover:opacity-80">
        {/* 'btn-primary' = Your CSS */}
        {/* 'hover:opacity-80' = Tailwind */}
        Click Me
      </button>
    </div>
  );
}
```

```css
/* MyComponent.css */
.custom-container {
  background: linear-gradient(45deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
  border-radius: 1rem;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  transition: all 0.3s ease;
}
```

### 2. Using Tailwind's @apply in Your CSS Files

You can use Tailwind utilities inside your CSS files:

```css
/* MyComponent.css */
.custom-button {
  @apply px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold;
  @apply hover:bg-blue-700 transition-colors;
  
  /* Add custom properties that Tailwind doesn't have */
  box-shadow: 0 4px 14px rgba(59, 130, 246, 0.4);
}

.card {
  @apply p-6 bg-white dark:bg-zinc-900 rounded-xl shadow-lg;
  
  /* Custom gradient border */
  border: 2px solid transparent;
  background-clip: padding-box;
}
```

### 3. Using CSS Modules with Tailwind

```jsx
// MyComponent.jsx
import styles from './MyComponent.module.css';

export default function MyComponent() {
  return (
    <div className={`${styles.container} flex flex-col gap-4`}>
      {/* CSS Module + Tailwind */}
      <h1 className={styles.title}>Hello</h1>
    </div>
  );
}
```

```css
/* MyComponent.module.css */
.container {
  @apply max-w-4xl mx-auto;
  background: linear-gradient(to right, #f3f4f6, #e5e7eb);
}

.title {
  @apply text-3xl font-bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}
```

### 4. Combining Classes Dynamically

```jsx
import clsx from 'clsx'; // or use a similar utility

export default function Button({ variant, className }) {
  return (
    <button
      className={clsx(
        'btn-base', // Your CSS class
        'px-4 py-2 rounded-lg transition-all', // Tailwind
        {
          'btn-primary': variant === 'primary', // Your CSS
          'bg-blue-600 hover:bg-blue-700': variant === 'primary', // Tailwind
        },
        className // Additional classes
      )}
    >
      Click Me
    </button>
  );
}
```

## Best Practices

### When to Use Tailwind
✅ Quick prototyping
✅ Responsive design (breakpoints)
✅ Hover/focus states
✅ Dark mode variants
✅ Spacing and layout
✅ Common UI patterns

```jsx
<div className="flex items-center justify-between p-4 bg-white dark:bg-zinc-900 rounded-lg shadow-md hover:shadow-lg transition-shadow">
```

### When to Use Custom CSS
✅ Complex animations
✅ Custom gradients
✅ Unique design patterns
✅ Reusable component styles
✅ Complex pseudo-selectors
✅ Browser-specific hacks

```css
.animated-gradient {
  background: linear-gradient(270deg, #667eea, #764ba2, #f093fb);
  background-size: 600% 600%;
  animation: gradientShift 10s ease infinite;
}

@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
```

### Hybrid Approach (Recommended)
Use Tailwind for structure and layout, custom CSS for unique styling:

```jsx
// Component
<div className="flex flex-col gap-4 p-6 custom-card">
  <h2 className="text-2xl font-bold custom-gradient-text">Title</h2>
  <p className="text-gray-600 dark:text-gray-300">Content</p>
</div>
```

```css
/* Custom CSS */
.custom-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  backdrop-filter: blur(10px);
}

.custom-gradient-text {
  background: linear-gradient(to right, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

## Organizing Your Styles

### Option 1: Keep Existing Structure
```
src/
├── components/
│   ├── Button/
│   │   ├── Button.jsx (uses Tailwind + custom CSS)
│   │   └── Button.css (custom styles)
│   └── Card/
│       ├── Card.jsx (uses Tailwind + custom CSS)
│       └── Card.css (custom styles)
```

### Option 2: Separate Concerns
```
src/
├── components/
│   ├── Button.jsx (mostly Tailwind)
│   └── Card.jsx (mostly Tailwind)
├── styles/
│   ├── custom-components.css (complex custom styles)
│   └── animations.css (custom animations)
```

### Option 3: CSS Modules
```
src/
├── components/
│   ├── Button/
│   │   ├── Button.jsx
│   │   └── Button.module.css
│   └── Card/
│       ├── Card.jsx
│       └── Card.module.css
```

## Tailwind @layer Directive

Use `@layer` to organize custom CSS that works with Tailwind:

```css
/* In any CSS file */

@layer base {
  /* Base styles - applied first */
  h1 {
    @apply text-4xl font-bold;
  }
  
  a {
    @apply text-blue-600 hover:text-blue-800;
  }
}

@layer components {
  /* Component styles - can be overridden by utilities */
  .btn {
    @apply px-4 py-2 rounded-lg font-semibold transition-colors;
  }
  
  .btn-primary {
    @apply bg-blue-600 text-white hover:bg-blue-700;
  }
  
  .card {
    @apply p-6 bg-white dark:bg-zinc-900 rounded-xl shadow-lg;
  }
}

@layer utilities {
  /* Custom utilities - highest priority */
  .text-gradient {
    background: linear-gradient(to right, #667eea, #764ba2);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  
  .glass-effect {
    backdrop-filter: blur(10px);
    background: rgba(255, 255, 255, 0.1);
  }
}
```

## Specificity and Overriding

### Tailwind Overriding Custom CSS
```jsx
<div className="custom-box bg-red-500">
  {/* Tailwind's bg-red-500 will override custom-box background */}
</div>
```

### Custom CSS Overriding Tailwind
```css
.custom-box {
  background-color: blue !important; /* Will override Tailwind */
}
```

### Better Approach - Use Specificity
```css
.custom-box.custom-box {
  /* Double class = higher specificity, no !important needed */
  background-color: blue;
}
```

## Real-World Example

```jsx
// ProductCard.jsx
import './ProductCard.css';

export default function ProductCard({ product }) {
  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900 rounded-xl shadow-lg hover:shadow-2xl transition-shadow product-card">
      {/* Tailwind: flex, flex-col, h-full, bg-white, dark:bg-zinc-900, rounded-xl, shadow-lg, hover:shadow-2xl, transition-shadow */}
      {/* Custom CSS: product-card (for special effects) */}
      
      <div className="relative overflow-hidden rounded-t-xl product-image-container">
        {/* Tailwind: relative, overflow-hidden, rounded-t-xl */}
        {/* Custom CSS: product-image-container (for hover effects) */}
        
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-48 object-cover"
        />
        {/* Tailwind: w-full, h-48, object-cover */}
      </div>
      
      <div className="flex-1 p-4">
        {/* Tailwind: flex-1, p-4 */}
        
        <h3 className="text-xl font-bold mb-2 product-title">
          {/* Tailwind: text-xl, font-bold, mb-2 */}
          {/* Custom CSS: product-title (for gradient text) */}
          {product.name}
        </h3>
        
        <p className="text-gray-600 dark:text-gray-300 text-sm">
          {/* Tailwind: text-gray-600, dark:text-gray-300, text-sm */}
          {product.description}
        </p>
      </div>
      
      <div className="p-4 pt-0">
        <button className="w-full btn-primary">
          {/* Tailwind: w-full */}
          {/* Custom CSS: btn-primary */}
          Add to Cart
        </button>
      </div>
    </div>
  );
}
```

```css
/* ProductCard.css */
.product-card {
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.product-image-container img {
  transition: transform 0.3s ease;
}

.product-image-container:hover img {
  transform: scale(1.1);
}

.product-title {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.btn-primary {
  @apply px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold;
  @apply hover:from-blue-700 hover:to-purple-700 transition-all;
  box-shadow: 0 4px 14px rgba(59, 130, 246, 0.4);
}

.btn-primary:hover {
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.6);
  transform: translateY(-2px);
}
```

## Summary

✅ Your setup already supports both Tailwind and regular CSS
✅ All your existing CSS files continue to work
✅ You can use both in the same component
✅ Use `@apply` to combine Tailwind utilities in CSS files
✅ Use `@layer` to organize custom styles
✅ Choose the right tool for each job

**The best approach:** Use Tailwind for common patterns and layout, custom CSS for unique designs and complex animations.
