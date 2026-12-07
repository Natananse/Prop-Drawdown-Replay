import { Header } from "./Header";
import { HeroBackground } from "./HeroBackground";
import { Footer } from "./landing/Footer";
import { PricingPlans } from "./landing/PricingPlans";
import styles from "./PricingPage.module.scss";

export function PricingPage() {
  return (
    <>
      <Header currentPage="pricing" />
      <main className={styles.main} id="main-content" tabIndex={-1}>
        <HeroBackground variant="pricing">
          <div className={styles.heading}>
            <h1>Plans and pricing</h1>
            <p>Replay your account history for free.</p>
          </div>
        </HeroBackground>
        <PricingPlans dedicated />
      </main>
      <Footer />
    </>
  );
}
