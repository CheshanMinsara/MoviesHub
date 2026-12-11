import { registerSW } from 'virtual:pwa-register';
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

const isDirectPlay = window.location.search.includes('play=1');
const splashDelayMs = isDirectPlay ? 150 : 2500;

// Hide splash after 2.5s (or immediately for direct playback)
setTimeout(() => {
  requestAnimationFrame(() => {
    const splash = document.getElementById("app-splash");
    if (splash) {
      splash.classList.add("hide");
      setTimeout(() => splash.remove(), isDirectPlay ? 150 : 400);
    }
  });
}, splashDelayMs);


registerSW({ immediate: true });
