import React from 'react';
import { createRoot } from 'react-dom/client';
 // Import de createRoot depuis 'react-dom'
import { BrowserRouter as Router } from 'react-router-dom';
import { App } from './containers';

import './index.css';

const root = createRoot(document.getElementById('root')); // Utilisation de createRoot
root.render(
  <React.StrictMode>
    <Router> 
      <App />
    </Router>
  </React.StrictMode>
);
