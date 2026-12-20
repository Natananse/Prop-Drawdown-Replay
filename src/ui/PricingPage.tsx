import { Header } from "./Header";
import { PricingBackground } from "./PricingBackground";
import { Footer } from "./landing/Footer";
import { PricingPlans } from "./landing/PricingPlans";
import styles from "./PricingPage.module.scss";

export function PricingPage() {
  return (
    <>
      <Header currentPage="pricing" />
      <main id="main-content" tabIndex={-1}>
        <PricingBackground>
          <div className={styles.heading}>
            <h1>
              Plans and <span>pricing</span>
            </h1>
            <p>Replay your account history for free.</p>
          </div>
        </PricingBackground>
        <PricingPlans dedicated />
      </main>
      <Footer />
    </>
  );
}
