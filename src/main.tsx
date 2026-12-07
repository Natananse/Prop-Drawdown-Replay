import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ReplayScreen } from "./ui/ReplayScreen";
import "./styles/main.scss";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ReplayScreen />
  </StrictMode>,
);
