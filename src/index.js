import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

/**
 * index.js
 * --------
 * Standard React entry point. Mounts <App /> into the #root element
 * defined in public/index.html. No routing, no global providers --
 * this app is intentionally small enough not to need them.
 */
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
