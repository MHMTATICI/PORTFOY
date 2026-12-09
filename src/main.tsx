import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/geist";
import "./index.css";
import App from "./App";
import Markets from "./Markets";

function routeOf() {
  const hash = window.location.hash.replace(/^#/, "");
  return hash === "/portfoy" || hash === "portfoy" ? "portfoy" : "piyasalar";
}

function Root() {
  const [route, setRoute] = useState(routeOf);
  useEffect(() => {
    const onHash = () => setRoute(routeOf());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return route === "portfoy" ? <App /> : <Markets />;
}

const root = document.getElementById("root");
if (!root) throw new Error("root element missing");

createRoot(root).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
