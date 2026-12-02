import { registerSW } from 'virtual:pwa-register';
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);

// Hide splash after 2.5s to show off the cool marquee animation
setTimeout(() => {
  requestAnimationFrame(() => {
    const splash = document.getElementById("app-splash");
    if (splash) {
      splash.classList.add("hide");
      setTimeout(() => splash.remove(), 400);
    }
  });
}, 2500);


registerSW({ immediate: true });
