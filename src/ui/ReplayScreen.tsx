import { useEffect, useRef } from "react";
import { Header } from "./Header";
import { ReplayTool } from "./ReplayTool";
import { Hero } from "./landing/Hero";
import { ExamplePreview, type ExamplePlayer } from "./landing/ExamplePreview";
import { HowItWorks } from "./landing/HowItWorks";
import { PricingPlans } from "./landing/PricingPlans";
import { Faq } from "./landing/Faq";
import { Footer } from "./landing/Footer";

export function ReplayScreen() {
  const example = useRef<ExamplePlayer>(null);
  useEffect(() => {
    // A cross-page fragment can arrive before React has mounted its destination.
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  }, []);
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target instanceof HTMLElement) {
            entry.target.dataset.reveal = "visible";
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.06 },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero onExample={() => example.current?.playFromStart()} />
        <ExamplePreview ref={example} />
        <HowItWorks />
        <ReplayTool />
        <PricingPlans />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
