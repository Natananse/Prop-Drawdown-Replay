import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ReplayScreen } from "./ui/ReplayScreen";
import "./ui/styles/base.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ReplayScreen />
  </StrictMode>,
);
