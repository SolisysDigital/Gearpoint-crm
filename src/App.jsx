/**
 * App.jsx — Root application component with React Router
 *
 * Routes matching gearpointcrm.com navigation:
 *  /          → HomePage
 *  /crm       → CrmPage
 *  /contact   → ContactPage
 *  /order     → OrderPage
 *  /about     → AboutPage
 */
import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar      from './components/layout/Navbar';
import Footer      from './components/layout/Footer';
import HomePage    from './pages/HomePage';
import SalesforcePage from './pages/SalesforcePage';
import QuickBooksPage from './pages/QuickBooksPage';
import DigitalMarketingPage from './pages/DigitalMarketingPage';
import PrivacyPage from './pages/PrivacyPage';
import RefundPage from './pages/RefundPage';
import TermsPage from './pages/TermsPage';
import ContactPage from './pages/ContactPage';
import OrderPage   from './pages/OrderPage';
import AboutPage   from './pages/AboutPage';

/** Scroll to top on every route change */
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

const RouteWrapper = () => {
  const location = useLocation();
  return (
    <div key={location.pathname}>
      <Routes>
        <Route path="/"            element={<HomePage       />} />
        <Route path="/services/salesforce" element={<SalesforcePage />} />
        <Route path="/services/quickbooks" element={<QuickBooksPage />} />
        <Route path="/services/digital-marketing" element={<DigitalMarketingPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/refund" element={<RefundPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/contact"     element={<ContactPage    />} />
        <Route path="/order"       element={<OrderPage      />} />
        <Route path="/about"       element={<AboutPage      />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </div>
  );
};

const App = () => (
  <BrowserRouter>
    <ScrollToTop />
    <Navbar />
    <RouteWrapper />
    <Footer />
  </BrowserRouter>
);

export default App;
