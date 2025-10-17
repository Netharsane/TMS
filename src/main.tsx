import React from "react";
import ReactDOM from "react-dom/client"; // Importing ReactDOM's createRoot method
import App from "./App.tsx"; // Importing the main App component
import "./index.css"; // Importing global styles

// Rendering the App component inside the root element in the DOM
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
