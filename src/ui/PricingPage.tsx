import { Activity, ArrowRight, Check } from "lucide-react";
import { Header } from "./Header";
import { HeroBackground } from "./HeroBackground";
import { Button } from "./components/button";
import "./pricing.css";

const features = [
  "Three loss limit rules",
  "CSV import or pasted balances",
  "Breach time and amount",
  "CSV and PNG downloads",
];

export function PricingPage() {
  return (
    <div className="pricing-page">
      <Header currentPage="pricing" />
      <main>
        <HeroBackground variant="pricing">
          <div className="pricing-heading">
            <h1>Plans and pricing</h1>
            <p>Check your account history against your loss limit.</p>
          </div>
          <article className="pricing-plan" aria-labelledby="free-plan">
            <div className="plan-rate">
              <div className="plan-name">
                <span className="plan-icon">
                  <Activity size={20} aria-hidden="true" />
                </span>
                <h2 id="free-plan">Free plan</h2>
              </div>
              <p className="plan-price">
                <strong>$0</strong> <span>per month</span>
              </p>
            </div>
            <div className="plan-features">
              <h3>What’s included</h3>
              <ul>
                {features.map((feature) => (
                  <li key={feature}>
                    <Check aria-hidden="true" size={18} />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
            <Button asChild className="open-replay">
              <a href="/">
                Open replay <ArrowRight size={17} aria-hidden="true" />
              </a>
            </Button>
          </article>
        </HeroBackground>
      </main>
      <footer className="pricing-footer">
        Estimate only, not financial advice.
      </footer>
    </div>
  );
}
