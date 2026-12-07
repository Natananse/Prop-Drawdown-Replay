import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PricingPage } from "./ui/PricingPage";
import "./styles/main.scss";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PricingPage />
  </StrictMode>,
);
