import React from 'react';
import { Link } from 'react-router-dom';
import './CrmPage.css';
import { CheckCircle } from 'lucide-react';
import SEO from '../components/SEO';
import quickbooksDashboard from '../assets/Images/quickbooks-dashboard.webp';

const blocks = [
  {
    title: 'Setup and configuration',
    body: 'A fresh QuickBooks setup tailored to your business — chart of accounts, customer and vendor structure, sales tax, and integrations with the other tools you use.'
  },
  {
    title: 'Migration and version upgrades',
    body: 'Desktop to Online, Pro to Premier to Enterprise, or moving from another accounting system altogether. We handle the data conversion and verification so nothing gets lost.'
  },
  {
    title: 'Cleanup and reconciliation',
    body: 'If your books are a mess — duplicate entries, unreconciled accounts, classification problems — we sort it out and get you back to a clean baseline.'
  },
  {
    title: 'Workflow and integration setup',
    body: 'Connecting QuickBooks to the systems around it: payroll, payment processors, bill pay, e-commerce platforms, and time tracking.'
  },
  {
    title: 'Training',
    body: 'Your bookkeeper, office manager, or you — trained on the parts of QuickBooks you actually use day to day. No cookie-cutter courses.'
  },
  {
    title: 'Ongoing support',
    body: 'On-call help when something breaks, a question comes up, or you need a second set of eyes before closing the month.'
  }
];

const QuickBooksPage = () => (
  <>
    <SEO 
      title="Intuit & QuickBooks" 
      description="Authorized Intuit Pro Advisor services for QuickBooks Online, QuickBooks Desktop, and Enterprise. Setup, migration, and reconciliation."
      keywords="QuickBooks ProAdvisor Texas, QuickBooks Desktop to Online migration, QuickBooks cleanup services, QuickBooks for non-profits"
    />

    <div className="crm-header">
      <div className="container crm-header__inner">
        <div className="crm-header__content">
          <span className="badge badge--primary" style={{ marginBottom: '1rem' }}>
            INTUIT & QUICKBOOKS
          </span>
          <h1>Your books, running the way they should.</h1>
          <p>
            Authorized Intuit Pro Advisor services for QuickBooks Online, QuickBooks Desktop, and Enterprise.
          </p>
          <div className="pro-advisor-badge" style={{ display: 'inline-flex', background: 'var(--color-heading)', borderColor: 'var(--color-heading)' }}>
            <span className="font-bold" style={{ color: '#2CA01C' }}>intuit</span>
            <span className="divider" style={{ color: 'rgba(255,255,255,0.3)' }}>|</span>
            <span style={{ color: '#fff' }}>Authorized ProAdvisor</span>
          </div>
          <div style={{ marginTop: '2rem' }}>
            <Link to="/contact" className="btn btn--primary btn--lg">
              Schedule a free consultation
            </Link>
          </div>
        </div>
        <div className="crm-header__image animate-slide-right">
          <img 
            src={quickbooksDashboard} 
            alt="Intuit QuickBooks Dashboard" 
          />
        </div>

      </div>
    </div>

    <section className="section crm-body">
      <div className="container">

        <div className="crm-intro">
          <h2>Clean books drive good decisions.</h2>
          <p>
            When your accounting system is set up right, everything downstream gets easier — taxes, reporting, payroll, decisions. When it's not, you spend hours every month wrestling with software that should be helping you.
          </p>
          <p>
            As an Intuit Authorized Pro Advisor, we set up, maintain, and upgrade QuickBooks for small businesses, nonprofits, and sole proprietors. We've worked through every version Intuit ships, and we know where the rough edges are.
          </p>
        </div>

        <div className="crm-features-grid">
          {blocks.map((block, i) => (
            <div key={i} className="crm-feature-card">
              <div className="crm-feature-card__icon">
                <CheckCircle size={28} strokeWidth={2} />
              </div>
              <h3>{block.title}</h3>
              <div className="crm-feature-card__content">
                <p>{block.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="crm-intro-block">
          <h2>Why an Authorized Pro Advisor Matters</h2>
          <p>
            Anyone can call themselves a QuickBooks expert. An Intuit Authorized Pro Advisor has direct access to Intuit support channels, advance notice of product updates, and verified training on every QuickBooks product. When something goes wrong with your software, that distinction matters — we can escalate issues that other consultants can't.
          </p>

          <h2>Who This Is For</h2>
          <ul>
            <li><CheckCircle color="var(--color-primary)" /> A small business owner who doesn't want to keep fighting your accounting system</li>
            <li><CheckCircle color="var(--color-primary)" /> A nonprofit needing to clean up grant tracking, fund accounting, or restricted donations</li>
            <li><CheckCircle color="var(--color-primary)" /> A sole proprietor who needs setup help and occasional check-ins, not a full-time bookkeeper</li>
            <li><CheckCircle color="var(--color-primary)" /> An organization moving from QuickBooks Desktop to Online, or upgrading versions</li>
          </ul>
        </div>

        <div className="crm-cta">
          <h2>Let's get your books in shape.</h2>
          <p>Whether you're starting fresh, untangling a mess, or planning an upgrade, we'll give you a straight answer about what's involved. Free consultation, no pressure.</p>
          <Link to="/contact" className="btn btn--primary btn--lg">
            Start the conversation
          </Link>
        </div>

      </div>
    </section>
  </>
);

export default QuickBooksPage;
