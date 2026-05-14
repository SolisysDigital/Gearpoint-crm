import React from 'react';
import { Link } from 'react-router-dom';
import './CrmPage.css';
import { CheckCircle } from 'lucide-react';
import SEO from '../components/SEO';

const blocks = [
  {
    title: 'Website design and development',
    body: 'Clean, fast websites built to convert. We focus on clear messaging, fast load times, and mobile-first design — the things that actually affect outcomes.'
  },
  {
    title: 'Search engine optimization (SEO)',
    body: 'Local and organic search strategies that compound over time. We focus on what works for small businesses: local SEO, on-page fundamentals, and content that earns its keep.'
  },
  {
    title: 'Paid advertising',
    body: 'Google Ads and social media campaigns sized to your budget. We start small, measure carefully, and scale what\'s working — instead of burning budget on broad campaigns.'
  },
  {
    title: 'Analytics and reporting',
    body: 'Clear monthly reports in plain English. You\'ll know what\'s working, what isn\'t, and where your money is going — without needing a marketing degree to read it.'
  },
  {
    title: 'Marketing for nonprofits',
    body: 'Donor acquisition campaigns, Google Ad Grants management, and event promotion built for the realities of nonprofit budgets and timelines.'
  }
];

const DigitalMarketingPage = () => (
  <>
    <SEO 
      title="Digital Marketing" 
      description="Practical websites, search visibility, and online campaigns for small businesses and nonprofits. Focused on conversions and measurable growth."
      keywords="SEO for non-profits, small business website design, donor acquisition campaigns, local SEO Texas, digital marketing for non-profits"
    />

    <div className="crm-header">
      <div className="container crm-header__inner">
        <div className="crm-header__content">
          <span className="badge badge--primary" style={{ marginBottom: '1rem' }}>
            DIGITAL MARKETING
          </span>
          <h1>Marketing that pays for itself.</h1>
          <p>
            Practical websites, search visibility, and online campaigns for small businesses and nonprofits.
          </p>
          <div style={{ marginTop: '2rem' }}>
            <Link to="/contact" className="btn btn--primary btn--lg">
              Schedule a free consultation
            </Link>
          </div>
        </div>
        <div className="crm-header__image animate-slide-right">
          <img 
            src="https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?auto=format&fit=crop&w=800&q=80" 
            alt="Digital Marketing and Analytics" 
          />
        </div>
      </div>
    </div>

    <section className="section crm-body">
      <div className="container">

        <div className="crm-intro">
          <h2>No fluff. No vanity metrics.</h2>
          <p>
            Most small businesses don't need a 12-channel marketing strategy. They need a website that converts visitors into customers, search visibility that brings the right people to their door, and campaigns that produce measurable results.
          </p>
          <p>
            That's the work we do — built for small budgets and held to one standard: did it actually move the needle?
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
          <h2>Our Philosophy</h2>
          <p>
            We don't take on clients we can't help. If your business needs a complete brand overhaul, or if your competitors have ten times your marketing budget, we'll tell you that up front. The marketing work that succeeds at small-business scale is focused, measured, and patient — and that's the only kind we do.
          </p>

          <h2>Who This Is For</h2>
          <ul>
            <li><CheckCircle color="var(--color-primary)" /> A small business that needs a real website, not a template someone threw together</li>
            <li><CheckCircle color="var(--color-primary)" /> A local service business that wants to rank in your area</li>
            <li><CheckCircle color="var(--color-primary)" /> A nonprofit looking to reach more donors or program participants online</li>
            <li><CheckCircle color="var(--color-primary)" /> An organization that's been burned by marketing agencies promising the world</li>
          </ul>
        </div>

        <div className="crm-cta">
          <h2>Let's see if there's a fit.</h2>
          <p>Tell us what you're trying to accomplish and what you've tried already. We'll give you an honest assessment — including whether marketing is the right place to spend your money right now.</p>
          <Link to="/contact" className="btn btn--primary btn--lg">
            Start the conversation
          </Link>
        </div>

      </div>
    </section>
  </>
);

export default DigitalMarketingPage;
