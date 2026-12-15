import React from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./styles/main.scss";
import App from "./app/App";

const rootElement = document.getElementById("root");
if (!rootElement) throw new Error('Root element "#root" was not found.');

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
