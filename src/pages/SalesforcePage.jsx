import React from 'react';
import { Link } from 'react-router-dom';
import './CrmPage.css';
import { CheckCircle, Network, Users, Settings, Database, GraduationCap, Headset } from 'lucide-react';
import SEO from '../components/SEO';
import salesforceDashboard from '../assets/Images/salesforce-dashboard.webp';

const blocks = [
  {
    title: 'Implementation from the ground up',
    body: 'Setting up Salesforce for organizations starting fresh. We handle the architecture, configuration, and rollout so your team has a working system from day one.',
    icon: Network
  },
  {
    title: 'Nonprofit Cloud (NPSP)',
    body: 'Specialized setup for nonprofits — donor management, gift processing, grants, program tracking, and the reports your board actually wants to see.',
    icon: Users
  },
  {
    title: 'Custom configuration',
    body: 'Custom objects, fields, page layouts, workflows, and automations built around your specific processes. No bloat, no unused features cluttering the interface.',
    icon: Settings
  },
  {
    title: 'Migration & rescue projects',
    body: 'Moving from spreadsheets, legacy CRMs, or stalled implementations. We\'ve inherited plenty of half-finished Salesforce orgs and gotten them back on track.',
    icon: Database
  },
  {
    title: 'Training and adoption',
    body: 'A CRM nobody uses is worse than no CRM at all. We train your team on the parts of Salesforce they actually need — in plain language, not Salesforce-speak.',
    icon: GraduationCap
  },
  {
    title: 'Ongoing support',
    body: 'A consistent point of contact when something changes — new staff, new processes, new questions. Most clients stay with us long after launch.',
    icon: Headset
  }
];

const SalesforcePage = () => (
  <>
    <SEO 
      title="Salesforce CRM" 
      description="Implementation, customization, and ongoing support for Salesforce — built for nonprofits and small businesses. Experts in Salesforce Nonprofit Cloud (NPSP)."
      keywords="Salesforce NPSP consulting, nonprofit CRM implementation, Salesforce custom configuration, Salesforce support for small business"
    />

    <div className="crm-header">
      <div className="container crm-header__inner">
        <div className="crm-header__content">
          <span className="badge badge--primary" style={{ marginBottom: '1rem' }}>
            SALESFORCE CRM
          </span>
          <h1>Salesforce, sized right for your organization.</h1>
          <p>
            Implementation, customization, and ongoing support — built for nonprofits and small businesses that need their CRM to actually work.
          </p>
          <div style={{ marginTop: '2rem' }}>
            <Link to="/contact" className="btn btn--primary btn--lg">
              Schedule a free consultation
            </Link>
          </div>
        </div>
        <div className="crm-header__image animate-slide-right">
          <img 
            src={salesforceDashboard}
            alt="Salesforce CRM Dashboard" 
          />
        </div>
      </div>
    </div>

    <section className="section crm-body">
      <div className="container">

        <div className="crm-intro">
          <h2>Powerful tool. Right-sized approach.</h2>
          <p>
            Salesforce can do almost anything — which is exactly why so many implementations stall. Teams get overwhelmed, configurations drift from how people actually work, and the system that was supposed to save time becomes another thing to manage.
          </p>
          <p>
            We help organizations cut through that complexity. Whether you're a nonprofit tracking donors, grants, and programs, or a small business managing leads, renewals, and customer service, we configure Salesforce to fit your workflow — not the other way around.
          </p>
        </div>

        <div className="crm-features-grid">
          {blocks.map((block, i) => (
            <div key={i} className="crm-feature-card">
              <div className="crm-feature-card__icon">
                {block.icon ? <block.icon size={28} strokeWidth={2} /> : <CheckCircle size={28} strokeWidth={2} />}
              </div>
              <h3>{block.title}</h3>
              <div className="crm-feature-card__content">
                <p>{block.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="crm-intro-block">
          <h2>Who This Is For</h2>
          <p>
            Our Salesforce work is a fit if you're:
          </p>
          <ul>
            <li><CheckCircle color="var(--color-primary)" /> A nonprofit looking to move from spreadsheets or an outdated database to NPSP</li>
            <li><CheckCircle color="var(--color-primary)" /> A small business that needs a real CRM but doesn't have an in-house admin</li>
            <li><CheckCircle color="var(--color-primary)" /> An organization with an existing Salesforce instance that has gone off the rails</li>
            <li><CheckCircle color="var(--color-primary)" /> A growing team that needs Salesforce configured around real workflows, not theory</li>
          </ul>
          <p style={{ marginTop: '2rem', fontStyle: 'italic' }}>
            If you're not sure whether Salesforce is the right tool for you, we'll tell you honestly. Sometimes the answer is a simpler system — and we'd rather earn your trust than oversell.
          </p>
        </div>

        <div className="crm-cta">
          <h2>Let's talk about your CRM.</h2>
          <p>Tell us where you are today — fresh start, mid-implementation, or trying to fix something that's not working. We'll give you a clear-eyed assessment, free of charge.</p>
          <Link to="/contact" className="btn btn--primary btn--lg">
            Start the conversation
          </Link>
        </div>

      </div>
    </section>
  </>
);

export default SalesforcePage;
