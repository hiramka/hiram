import React from 'react';
import ReactDOM from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import { track } from '@vercel/analytics';
import App from './App';
import './styles/index.css';
import { registerAnalyticsSender } from './utils/analytics';

registerAnalyticsSender((name, data) => {
  track(name, data);
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
    <Analytics />
  </React.StrictMode>,
);
