import React from "react";
import { createRoot } from "react-dom/client"; // Updated import
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";

// Get the root element
const container = document.getElementById("root");

// Create a root
const root = createRoot(container);

// Render your app
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
