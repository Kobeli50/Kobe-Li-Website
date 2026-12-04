import physicalIntelligenceLogo from "@/assets/companies/physical-intelligence.png";
import "./PortfolioSections.css";

const Investments = () => (
  <section id="companies" className="portfolio-section portfolio-section--first page-width" aria-labelledby="companies-title">
    <div className="portfolio-section__inner">
      <h2 id="companies-title" className="portfolio-section__title">Companies</h2>
      <a
        className="portfolio-entry"
        href="https://www.pi.website/"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="portfolio-entry__icon">
          <img src={physicalIntelligenceLogo} alt="Physical Intelligence logo" width={48} height={48} loading="lazy" />
        </span>
        <div className="portfolio-entry__copy">
          <p className="portfolio-entry__label">Early investor</p>
          <h3>Physical Intelligence</h3>
          <p>Invested through an SPV.</p>
          <span className="portfolio-entry__action">Visit website<span className="sr-only"> (opens in a new tab)</span></span>
        </div>
      </a>
    </div>
  </section>
);

export default Investments;
