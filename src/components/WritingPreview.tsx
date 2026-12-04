import { Link } from "react-router-dom";
import SubstackIcon from "@/components/icons/SubstackIcon";
import "./PortfolioSections.css";

const WritingPreview = () => (
  <section id="writing" className="portfolio-section page-width" aria-labelledby="home-writing-title">
    <div className="portfolio-section__inner">
      <div className="portfolio-section__heading">
        <h2 id="home-writing-title" className="portfolio-section__title">Writing</h2>
        <Link to="/blogs" className="text-link">View all writing</Link>
      </div>
      <a className="portfolio-entry" href="https://substack.com/@kobeli2" target="_blank" rel="noopener noreferrer">
        <span className="portfolio-entry__icon"><SubstackIcon aria-hidden="true" /></span>
        <div className="portfolio-entry__copy">
          <h3>Substack</h3>
          <span className="portfolio-entry__action">Read &amp; subscribe<span className="sr-only"> (opens in a new tab)</span></span>
        </div>
      </a>
    </div>
  </section>
);

export default WritingPreview;
