/**
 * pages/HomePage.jsx
 * Main landing page — assembles all sections.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import ServiceCard from '../components/sections/ServiceCard';
import SEO         from '../components/SEO';
import { HERO, ABOUT, AREAS_OF_PRACTICE, SITE_EMAIL } from '../constants/siteData';
import { Phone, FileText, Headset } from 'lucide-react';
import './HomePage.css';

// Trust Badges & Logos
import salesforceBadge from '../assets/Images/salesforce-partner-badge.png';
import intuitBadge from '../assets/Images/intuit-proadvisor-badge.png';
import intuitProAdvisorDesktop from '../assets/Images/intuit-certified-proadvisor-desktop.png';
// import clientLogo1 from '../assets/Images/client-logo-1.png';
// import clientLogo2 from '../assets/Images/client-logo-2.png';
// import clientLogo3 from '../assets/Images/client-logo-3.png';
import heroHome1 from '../assets/Images/hero-home-2.jpeg';

/* ─── Hero ───────────────────────────────────────────────────── */
const HeroSection = () => (
  <section id="home" className="hero" aria-label="Hero">
    <div className="container">
      <p className="hero__eyebrow">GEARPOINT SOLUTIONS</p>
      <p className="hero__subtitle">AI based productivity solutions for nonprofits and small businesses</p>
      <h1 className="hero__title animate-fade-up">
        Take your non-profit management<br />
        to the <span>next level</span> with AI based technology adoption
      </h1>
      <div className="hero__actions animate-fade-up delay-200">
        <Link to="/contact" className="btn btn--primary btn--lg">
          Schedule a free consultation
        </Link>
        <a href="#services" className="btn btn--outline btn--lg">
          Explore our services
        </a>
      </div>

      <div className="hero__badges animate-fade-up delay-200">
        <div className="hero__badge-item">
          <img src={salesforceBadge} alt="Salesforce Partner Badge" className="hero__badge-img" />
          <span><strong>Salesforce</strong> Partner</span>
        </div>
        <div className="hero__badge-item">
          <img src={intuitBadge} alt="Intuit ProAdvisor Badge" className="hero__badge-img" />
          <span>Authorized <strong>ProAdvisor</strong></span>
        </div>
      </div>
    </div>
    <div className="hero__banner">
      <img
        src={heroHome1}
        alt="GearPoint Solutions - AI Productivity"
        loading="eager"
      />
    </div>
  </section>
);

/* ─── About ───────────────────────────────────────────────────── */
const AboutSection = () => (
  <section id="about" className="section about-banner" aria-label="About GearPoint">
    <div className="container">
      <div className="about-banner__inner">
        <div className="about-banner__image animate-slide-right">
          <img
            src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80"
            alt="GearPoint team"
            loading="lazy"
          />
        </div>
        <div className="about-banner__content animate-fade-up">
          <span className="badge badge--primary">ABOUT US</span>
          <h2 style={{ marginTop: '1rem' }}>
            We're a small team — on purpose.
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-lg)', lineHeight: 1.8 }}>
            GearPoint Solutions is a boutique technology consulting firm focused on the needs of Non-Profits and Small businesses.
          </p>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-lg)', lineHeight: 1.8 }}>
            We believe that every business, regardless of its size, should have access to the most advanced tools and technologies to help them better serve their customers and grow their business.
          </p>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-lg)', lineHeight: 1.8 }}>
            We started GearPoint because we saw a gap. Larger consulting firms aren't built for organizations under a certain revenue threshold. Generic IT shops don't understand the workflows nonprofits and small businesses actually use. We sit in between — technically deep enough for complex implementations, small enough that you'll always talk to the person doing the work.
          </p>
          <Link to="/about" className="btn btn--primary">
            Learn more about us →
          </Link>
        </div>
      </div>
    </div>
  </section>
);


/* ─── Areas of Practice ─────────────────────────────────────────── */
const AreasOfPracticeSection = () => (
  <section id="services" className="section services" aria-label="Areas of Practice">
    <div className="container">
      <div className="section-header">
        <span className="badge badge--primary">AREAS OF PRACTICE</span>
        <h2>Three things we do, and do well.</h2>
        <p>
          We've focused our practice deliberately. Here's where we deliver real value for the organizations we serve.
        </p>
      </div>
      <div className="services__grid">
        {AREAS_OF_PRACTICE.map((service, index) => (
          <ServiceCard key={service.id} {...service} index={index} />
        ))}
      </div>
    </div>
  </section>
);

/* ─── How We Work ─────────────────────────────────────────────── */
const HowWeWorkSection = () => (
  <section className="section bg-alt" aria-label="How We Work">
    <div className="container">
      <div className="section-header">
        <span className="badge badge--primary">OUR PROCESS</span>
        <h2>How we work</h2>
        <p>
          No long sales cycles. No mystery pricing. Here's what working with us actually looks like.
        </p>
      </div>
      <div className="services__grid">
        <div className="step-card">
          <div className="step-card__icon">
            <Phone size={28} strokeWidth={2} />
          </div>
          <h3>1. Discovery call</h3>
          <p>We learn what you're trying to accomplish — your goals, your pain points, and how your team actually works day to day.</p>
        </div>
        <div className="step-card">
          <div className="step-card__icon">
            <FileText size={28} strokeWidth={2} />
          </div>
          <h3>2. Clear scope and pricing</h3>
          <p>Written proposal, no surprises. You'll know exactly what we're doing, how long it'll take, and what it costs — before we start.</p>
        </div>
        <div className="step-card">
          <div className="step-card__icon">
            <Headset size={28} strokeWidth={2} />
          </div>
          <h3>3. Implementation and ongoing support</h3>
          <p>We stay involved after launch. New questions, new staff, process changes — we're a consistent point of contact, not a one-and-done vendor.</p>
        </div>
      </div>
    </div>
  </section>
);

/* ─── Testimonials ────────────────────────────────────────────── */
const TESTIMONIALS = [
  {
    quote: "GearPoint transformed how we manage our donor relationships. The Salesforce implementation was smooth, and the team stayed with us well past launch to make sure everything worked the way we needed it to.",
    name: "Sarah Mitchell",
    role: "Executive Director",
    org: "A Dallas Company",
  },
  {
    quote: "We'd been fighting QuickBooks for years. GearPoint cleaned up our books in two weeks and set up workflows that save our office manager hours every month. Wish we'd found them sooner.",
    name: "James Rivera",
    role: "Owner",
    org: "A Landscaping company",
  },
  {
    quote: "They built us a website that actually brings in leads, and the SEO work has us ranking on the first page for three of our key services. Real results, not just reports.",
    name: "Priya Desai",
    role: "Program Director",
    org: "Technology Company",
  },
];

const TestimonialsSection = () => (
  <section className="section testimonials" aria-label="Testimonials">
    <div className="container">
      <div className="section-header">
        <span className="badge badge--primary">WHAT CLIENTS SAY</span>
        <h2>Don't take our word for it</h2>
        <p>
          Here's what organizations like yours have said about working with us.
        </p>
      </div>
      <div className="testimonials__grid">
        {TESTIMONIALS.map((t, i) => (
          <div key={i} className="testimonial-card">
            <div className="testimonial-card__quote">
              <span className="testimonial-card__mark">"</span>
              <p>{t.quote}</p>
            </div>
            <div className="testimonial-card__author">
              <div className="testimonial-card__avatar">
                {t.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <strong className="testimonial-card__name">{t.name}</strong>
                <p className="testimonial-card__role">{t.role}, {t.org}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── CTA ─────────────────────────────────────────────────────── */
const CTASection = () => (
  <section id="contact" className="section home-cta" aria-label="Get in touch">
    <div className="container text-center">
      <p className="home-cta__eyebrow">READY WHEN YOU ARE</p>
      <h2 style={{ marginBottom: '1.5rem' }}>Not sure where to start?</h2>
      <p className="home-cta__description">
        Most of our clients didn't either. Tell us what's slowing you down — we'll tell you whether we can help, and roughly what it'll cost. Free consultation, no commitment.
      </p>
      <Link to="/contact" className="btn btn--primary btn--lg">
        Schedule your consultation
      </Link>
    </div>
  </section>
);

const ProAdvisorSection = () => (
  <section className="section proadvisor" aria-label="Intuit QuickBooks ProAdvisor">
    <div className="container">
      <div className="proadvisor__inner">
        <div className="proadvisor__badge">
          <img
            src={intuitProAdvisorDesktop}
            alt="Intuit QuickBooks Certified ProAdvisor Desktop"
            loading="lazy"
          />
        </div>
        <div className="proadvisor__content">
          <span className="badge badge--primary">CERTIFIED PROADVISOR</span>
          <h2>Authorized Intuit QuickBooks expertise</h2>
          <p>
            As certified Intuit QuickBooks ProAdvisors, GearPoint Solutions delivers authorized solutions engineered to optimize your bookkeeping efficiency and mitigate compliance risks. Our specialized training ensures your accounting data infrastructure is accurately configured from day one, while our preferred partner status grants your business access to exclusive software discounts. Additionally, our direct line to priority enterprise support eliminates standard technical delays, safeguarding your operational productivity so you can focus entirely on scaling your enterprise.
          </p>
        </div>
      </div>
    </div>
  </section>
);

const HomePage = () => (
  <main>
    <SEO 
      title="Home" 
      description="GearPoint Solutions provides AI-driven productivity solutions for non-profits and small businesses. Specializing in Salesforce NPSP, QuickBooks ProAdvisor support, and high-impact digital marketing."
      keywords="non-profit technology Texas, Salesforce CRM consulting, QuickBooks setup, small business AI adoption, GearPoint Solutions"
    />

    <HeroSection />
    <AreasOfPracticeSection />
    <HowWeWorkSection />
    <ProAdvisorSection />
    <TestimonialsSection />
    <AboutSection />
    <CTASection />
  </main>
);

export default HomePage;

