# Hybrid Tailwind + CSS Example

## Your Current Setup Works Perfectly!

Here's how your existing components can use both Tailwind and regular CSS together.

## Example 1: Existing Component with Both

Let's say you have a component that already uses custom CSS:

```jsx
// src/pages/home/Home.jsx
import './Home.css';

export default function Home() {
  return (
    <div className="home-container flex flex-col gap-6 p-8">
      {/* 'home-container' = Your custom CSS */}
      {/* 'flex flex-col gap-6 p-8' = Tailwind */}
      
      <header className="custom-header text-center">
        {/* 'custom-header' = Your CSS */}
        {/* 'text-center' = Tailwind */}
        <h1 className="text-4xl font-bold mb-4">Welcome Home</h1>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* All Tailwind for responsive grid */}
        <div className="card-custom hover:shadow-xl transition-shadow">
          {/* 'card-custom' = Your CSS */}
          {/* 'hover:shadow-xl transition-shadow' = Tailwind */}
          <h2 className="text-xl font-semibold">Card 1</h2>
        </div>
      </div>
    </div>
  );
}
```

```css
/* src/pages/home/Home.css */
.home-container {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

.custom-header {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 2rem;
  border-radius: 1rem;
}

.card-custom {
  @apply p-6 bg-white rounded-xl; /* Using Tailwind utilities */
  border: 2px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(5px);
}
```

## Example 2: Sidebar with Mixed Styles

```jsx
// src/Layout/SideBar/SideBar.jsx
import './SideBar.css';

export default function SideBar() {
  return (
    <aside className="sidebar-container fixed left-0 top-0 h-screen w-64 overflow-y-auto">
      {/* 'sidebar-container' = Your CSS */}
      {/* 'fixed left-0 top-0 h-screen w-64 overflow-y-auto' = Tailwind */}
      
      <nav className="p-4 space-y-2">
        {/* Tailwind for spacing */}
        
        <a href="/home" className="nav-item flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors">
          {/* 'nav-item' = Your CSS for special effects */}
          {/* Rest = Tailwind for layout and states */}
          <span>Home</span>
        </a>
        
        <a href="/explore" className="nav-item flex items-center gap-3 p-3 rounded-lg">
          <span>Explore</span>
        </a>
      </nav>
    </aside>
  );
}
```

```css
/* src/Layout/SideBar/SideBar.css */
.sidebar-container {
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-item {
  position: relative;
  color: white;
  text-decoration: none;
}

.nav-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 0;
  background: linear-gradient(to bottom, #667eea, #764ba2);
  transition: height 0.3s ease;
}

.nav-item:hover::before {
  height: 100%;
}
```

## Example 3: Search Component

```jsx
// src/Common/Search/Search.jsx
import './Search.css';

export default function Search() {
  return (
    <div className="search-wrapper relative w-full max-w-md">
      {/* 'search-wrapper' = Your CSS */}
      {/* 'relative w-full max-w-md' = Tailwind */}
      
      <input
        type="text"
        placeholder="Search..."
        className="search-input w-full px-4 py-2 pr-10 rounded-full bg-gray-100 dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        {/* 'search-input' = Your CSS for special effects */}
        {/* Rest = Tailwind for styling and states */}
      />
      
      <button className="search-button absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors">
        {/* 'search-button' = Your CSS */}
        {/* Rest = Tailwind */}
        🔍
      </button>
    </div>
  );
}
```

```css
/* src/Common/Search/Search.css */
.search-wrapper {
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1));
}

.search-input {
  border: 2px solid transparent;
  background-clip: padding-box;
  transition: all 0.3s ease;
}

.search-input:focus {
  border-color: #667eea;
  background: white;
}

.search-button {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}
```

## Example 4: Create Page with Form

```jsx
// src/pages/create/Create.jsx
import './Create.css';

export default function Create() {
  return (
    <div className="create-page min-h-screen flex items-center justify-center p-4">
      {/* 'create-page' = Your CSS for background */}
      {/* Rest = Tailwind for layout */}
      
      <form className="create-form w-full max-w-2xl space-y-6">
        {/* 'create-form' = Your CSS */}
        {/* 'w-full max-w-2xl space-y-6' = Tailwind */}
        
        <div className="form-group">
          {/* 'form-group' = Your CSS */}
          
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            {/* Tailwind for styling */}
            Title
          </label>
          
          <input
            type="text"
            className="input-field w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            {/* 'input-field' = Your CSS for special effects */}
            {/* Rest = Tailwind */}
          />
        </div>
        
        <div className="form-group">
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Description
          </label>
          
          <textarea
            className="input-field w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
            {/* Mix of both */}
          />
        </div>
        
        <button
          type="submit"
          className="submit-button w-full py-3 rounded-lg font-semibold text-white"
        >
          {/* 'submit-button' = Your CSS for gradient and animation */}
          {/* 'w-full py-3 rounded-lg font-semibold text-white' = Tailwind */}
          Create Post
        </button>
      </form>
    </div>
  );
}
```

```css
/* src/pages/create/Create.css */
.create-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.create-form {
  @apply bg-white dark:bg-zinc-900 p-8 rounded-2xl shadow-2xl;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.form-group {
  position: relative;
}

.input-field {
  transition: all 0.3s ease;
}

.input-field:focus {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(59, 130, 246, 0.2);
}

.submit-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  background-size: 200% 200%;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.submit-button:hover {
  background-position: right center;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.submit-button::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}

.submit-button:active::before {
  width: 300px;
  height: 300px;
}
```

## Key Takeaways

### ✅ What Works Great Together

1. **Tailwind for Structure**
   ```jsx
   className="flex items-center justify-between p-4 gap-4"
   ```

2. **Custom CSS for Unique Effects**
   ```css
   .custom-gradient {
     background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
   }
   ```

3. **Combine Both**
   ```jsx
   className="custom-gradient flex items-center p-6 rounded-xl"
   ```

4. **Use @apply in CSS**
   ```css
   .my-button {
     @apply px-4 py-2 bg-blue-600 text-white rounded-lg;
     box-shadow: 0 4px 14px rgba(59, 130, 246, 0.4);
   }
   ```

### 🎯 Best Practices

- Use Tailwind for: layout, spacing, colors, responsive design, states
- Use Custom CSS for: animations, gradients, complex effects, unique designs
- Mix them freely in the same component
- Use `@apply` to keep CSS DRY while using Tailwind utilities
- Keep your existing CSS files - they work perfectly with Tailwind!

### 📝 Your Current Setup

```
app/globals.css
├── @tailwind directives (Tailwind utilities available)
├── Your existing CSS imports (All still work!)
└── Custom styles (Can override Tailwind if needed)
```

**Everything works together seamlessly!** 🎉
