import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { App } from "./App";
import "./styles/homepage.css";
import "./styles/mobile.css";
import "./styles/responsive.css";
import "./styles/night-theme.css";

// The homepage is the only route; retired template URLs resolve to it.
if (window.location.pathname !== "/") window.history.replaceState(null, "", "/");
const container = document.getElementById("main");
if (!container) throw new Error("Missing portfolio root");
// Commit the page and pin spacers before native browser scroll restoration.
// A deferred empty root has no scroll range when Chrome restores a reload.
flushSync(() => createRoot(container).render(<App />));
