import { BookOpen } from "lucide-react";
import "./PortfolioSections.css";

const Projects = () => (
  <section id="projects" className="portfolio-section page-width" aria-labelledby="projects-title">
    <div className="portfolio-section__inner">
      <h2 id="projects-title" className="portfolio-section__title">Projects</h2>
      <a className="portfolio-entry" href="https://tryopenledger.com" target="_blank" rel="noopener noreferrer">
        <span className="portfolio-entry__icon portfolio-entry__icon--soft" aria-hidden="true"><BookOpen size={28} strokeWidth={1.5} /></span>
        <div className="portfolio-entry__copy">
          <h3>OpenLedger</h3>
          <p>Split your expenses</p>
          <span className="portfolio-entry__action">tryopenledger.com<span className="sr-only"> (opens in a new tab)</span></span>
        </div>
      </a>
    </div>
  </section>
);

export default Projects;
