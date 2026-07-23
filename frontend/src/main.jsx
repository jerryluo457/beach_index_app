import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/*
      HashRouter, not BrowserRouter — required by GitHub Pages.

      Pages is a static file host with no rewrite rules, so a request for
      /beach_index_app/beach/lake-worth looks for a FILE at that path and
      returns a genuine 404. That breaks refreshes and any shared link.

      The common workaround is a 404.html that copies index.html and replays
      the path, but it costs a visible redirect flash and can lose the route.
      Hash routes (/#/beach/lake-worth) never reach the server as a path, so
      they work unconditionally — refresh, deep link, back button. The URLs are
      slightly uglier; that is the whole trade.
    */}
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
)
