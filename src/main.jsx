// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import Shell from './Layout/Shell/Shell';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Shell>
      <App />
    </Shell>
  </React.StrictMode>
);