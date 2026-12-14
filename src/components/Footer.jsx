import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import './Footer.css';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div>
            <Link to="/" aria-label="CampusConnect Home">
              <Logo light />
            </Link>
            <p className="footer__tagline">
              CampusConnect – Student Opportunity &amp; Career Hub. A centralized frontend
              platform built to help college students discover internships, hackathons,
              learning paths, projects, and career roadmaps.
            </p>
            <span className="footer__note">
              Static SPA Frontend • Sample Demo Data Clearly Labeled
            </span>
          </div>

          <div>
            <h3 className="footer__heading">Opportunities</h3>
            <ul className="footer__list">
              <li>
                <Link to="/internships" className="footer__link">
                  Internship Hub
                </Link>
              </li>
              <li>
                <Link to="/hackathons" className="footer__link">
                  Hackathon Zone
                </Link>
              </li>
              <li>
                <Link to="/projects" className="footer__link">
                  Project Showcase
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Learn &amp; Grow</h3>
            <ul className="footer__list">
              <li>
                <Link to="/learning" className="footer__link">
                  Learning Hub
                </Link>
              </li>
              <li>
                <Link to="/roadmaps" className="footer__link">
                  Career Roadmaps
                </Link>
              </li>
              <li>
                <Link to="/roadmaps?track=cloud-engineer" className="footer__link">
                  Cloud &amp; DevOps Track
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer__heading">Platform</h3>
            <ul className="footer__list">
              <li>
                <Link to="/about" className="footer__link">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="footer__link">
                  Contact Demo
                </Link>
              </li>
              <li>
                <Link to="/monitoring" className="footer__link">
                  S3 &amp; Site Monitoring
                </Link>
              </li>
              <li>
                <Link to="/budget" className="footer__link">
                  Admin Cost &amp; Budget
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>
            &copy; {new Date().getFullYear()} CampusConnect. Built with React &amp; Vite for
            static cloud hosting.
          </p>
          <p>
            Note: Internships, hackathons, projects, and testimonials shown are illustrative
            demo content.
          </p>
        </div>
      </div>
    </footer>
  );
}
