/**
 * components/layout/Navbar.jsx
 * Uses React Router <NavLink> so the active page is highlighted.
 */
import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useScrolled } from '../../hooks/useScrolled';
import { NAV_LINKS } from '../../constants/siteData';
import logo_nav from '../../assets/Images/Logos/logo-nav-small.webp';
import { X } from 'lucide-react';
import './Navbar.css';


const Navbar = () => {
  const scrolled        = useScrolled(30);
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  // Prevent scroll when mobile menu is open
  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
      <header className={`navbar${scrolled ? ' navbar--scrolled' : ''}`}>
        <div className="container navbar__inner">
          {/* Logo */}
          <Link to="/" className="navbar__logo" onClick={close}>
            <img src={logo_nav} alt="GearPoint Solutions Logo" className="navbar__logo-img" />
            <span className="navbar__wordmark">GearPoint Solutions</span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Main navigation">
            <ul className="navbar__links">
              {NAV_LINKS.map(link => (
                <li key={link.label} className={link.subLinks ? 'has-dropdown' : ''}>
                  {link.subLinks ? (
                    <>
                      <span className="nav-dropdown-toggle">{link.label} ▾</span>
                      <ul className="nav-dropdown">
                        {link.subLinks.map(sub => (
                          <li key={sub.href}>
                            <NavLink to={sub.href} className={({ isActive }) => isActive ? 'active' : ''} onClick={close}>
                              {sub.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <NavLink
                      to={link.href}
                      className={({ isActive }) => isActive ? 'active' : ''}
                      end={link.href === '/'}
                    >
                      {link.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop CTA */}
          <Link to="/contact" className="btn btn--primary navbar__cta">
            Schedule Consultation
          </Link>

          {/* Hamburger */}
          <button
            className={`navbar__hamburger${open ? ' open' : ''}`}
            onClick={() => setOpen(o => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            <span /><span /><span />
          </button>
        </div>
      </header>

      {/* Mobile menu overlay */}
      <div 
        className={`navbar__overlay${open ? ' open' : ''}`} 
        onClick={close}
        aria-hidden="true"
      />

      {/* Mobile menu */}
      <nav className={`navbar__mobile${open ? ' open' : ''}`} aria-label="Mobile navigation">
        <div className="navbar__mobile-header">
          <div className="navbar__logo">
            <img src={logo_nav} alt="GearPoint Solutions Logo" className="navbar__logo-img" style={{ marginTop: 0 }} />
            <span className="navbar__wordmark" style={{ color: '#1B6CA8' }}>GearPoint Solutions</span>
          </div>
          <button className="navbar__mobile-close" onClick={close} aria-label="Close menu">
            <X size={28} />
          </button>
        </div>

        {NAV_LINKS.map(link => (
          <React.Fragment key={link.label}>
            {link.subLinks ? (
              <div className="mobile-dropdown">
                <div className="mobile-dropdown-title">{link.label}</div>
                {link.subLinks.map(sub => (
                  <NavLink
                    key={sub.href}
                    to={sub.href}
                    onClick={close}
                    className={({ isActive }) => isActive ? 'active mobile-sublink' : 'mobile-sublink'}
                  >
                    {sub.label}
                  </NavLink>
                ))}
              </div>
            ) : (
              <NavLink
                to={link.href}
                end={link.href === '/'}
                onClick={close}
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                {link.label}
              </NavLink>
            )}
          </React.Fragment>
        ))}
        <Link to="/contact" className="btn btn--primary btn--lg" onClick={close}>
          Consultation
        </Link>
      </nav>
    </>
  );
};

export default Navbar;
