// frontend/src/main.tsx
// Production-grade React entry bootstrap for VELORA

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

/**
 * Ensure root element exists before mounting.
 * Prevents silent runtime crashes.
 */
const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element with id 'root' not found in index.html");
}

const root = ReactDOM.createRoot(rootElement);

/**
 * StrictMode only in development.
 * Avoids double rendering issues in production.
 */
const AppWrapper =
  import.meta.env.DEV ? (
    <React.StrictMode>
      <App />
    </React.StrictMode>
  ) : (
    <App />
  );

root.render(AppWrapper);