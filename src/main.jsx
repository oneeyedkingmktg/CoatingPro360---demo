import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
// ============================================================
// iframe auto-height support (CP360 demo)
// ============================================================
function sendCp360Height() {
  const height = document.documentElement.scrollHeight;
  window.parent.postMessage({ cp360Height: height }, "*");
}

window.addEventListener("load", sendCp360Height);
window.addEventListener("resize", sendCp360Height);

// Re-fire for dynamic UI changes
setInterval(sendCp360Height, 500);
