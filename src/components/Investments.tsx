import { ArrowUpRight } from "lucide-react";
import physicalIntelligenceLogo from "@/assets/companies/physical-intelligence.png";
import "./Investments.css";

const Investments = () => (
  <section id="investments" className="investments page-width" aria-labelledby="investments-title">
    <div className="investments__inner">
      <h2 id="investments-title">Investments</h2>
      <a
        className="investment-card"
        href="https://www.pi.website/"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="investment-card__logo">
          <img src={physicalIntelligenceLogo} alt="Physical Intelligence logo" width={48} height={48} loading="lazy" />
        </span>
        <div className="investment-card__copy">
          <p className="eyebrow">Early investor</p>
          <h3>Physical Intelligence</h3>
          <p className="investment-card__description">Invested through an SPV.</p>
        </div>
        <span className="investment-card__link">
          Visit website <ArrowUpRight size={18} aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </span>
      </a>
    </div>
  </section>
);

export default Investments;
