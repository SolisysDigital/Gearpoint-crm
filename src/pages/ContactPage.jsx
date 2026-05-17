/**
 * pages/ContactPage.jsx
 * Task 4: POST JSON to /api/contact.php via fetch — loading / success / error states,
 *         disabled controls while submitting, env-based API URL.
 * Task 5: Blur inline validation, clear success UX, HTTP-aware errors, duplicate-submit guard,
 *         scroll to first issue, aria hooks, message length hint.
 */
import React, { useState, useRef, useEffect } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { SITE_EMAIL, SITE_ADDRESS, REQUEST_TYPES } from '../constants/siteData';
import SEO from '../components/SEO';
import './ContactPage.css';

const CONTACT_API =
  import.meta.env.VITE_CONTACT_API_URL?.trim() || '/api/contact.php';

const RECAPTCHA_SITE_KEY =
  import.meta.env.VITE_RECAPTCHA_SITE_KEY?.trim() ||
  (import.meta.env.DEV ? '6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI' : '');

/** Align with api/contact.php caps */
const MAX_FIRST = 100;
const MAX_LAST = 100;
const MAX_EMAIL = 254;
const MAX_PHONE = 50;
const MAX_MESSAGE = 10000;

const FETCH_TIMEOUT_MS = 30_000;

const INITIAL_STATE = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  requestType: '',
  message: '',
};

const FIELD_ORDER = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'requestType',
  'message',
  'recaptcha',
];

function validateField(name, form) {
  const v = form[name];
  const s = typeof v === 'string' ? v : v ?? '';

  switch (name) {
    case 'firstName': {
      const t = s.trim();
      if (!t) return 'First name is required';
      if (t.length > MAX_FIRST) return `First name must be at most ${MAX_FIRST} characters`;
      return '';
    }
    case 'lastName': {
      const t = s.trim();
      if (!t) return 'Last name is required';
      if (t.length > MAX_LAST) return `Last name must be at most ${MAX_LAST} characters`;
      return '';
    }
    case 'email': {
      const t = s.trim();
      if (!t) return 'Email is required';
      if (t.length > MAX_EMAIL) return 'Email is too long';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) return 'Enter a valid email address';
      return '';
    }
    case 'phone': {
      const t = s.trim();
      if (!t) return 'Phone is required';
      if (t.length > MAX_PHONE) return `Phone must be at most ${MAX_PHONE} characters`;
      return '';
    }
    case 'requestType':
      return s ? '' : 'Please select a request type';
    case 'message': {
      const t = s.trim();
      if (!t) return 'Message is required';
      if (s.length > MAX_MESSAGE) return `Message must be at most ${MAX_MESSAGE} characters`;
      return '';
    }
    default:
      return '';
  }
}

function validateAll(form) {
  const e = {};
  for (const key of [
    'firstName',
    'lastName',
    'email',
    'phone',
    'requestType',
    'message',
  ]) {
    const msg = validateField(key, form);
    if (msg) e[key] = msg;
  }
  return e;
}

function scrollFirstErrorIntoView(errorKeys) {
  for (const key of FIELD_ORDER) {
    if (!errorKeys.includes(key)) continue;
    const id = key === 'recaptcha' ? 'contact-recaptcha' : key;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (key !== 'recaptcha' && el.focus) el.focus();
      break;
    }
  }
}

function mapServerErrors(serverErrors) {
  const serverFieldMap = {
    name: 'firstName',
    email: 'email',
    message: 'message',
    recaptcha: 'recaptcha',
  };
  const next = {};
  if (serverErrors && typeof serverErrors === 'object') {
    for (const [k, v] of Object.entries(serverErrors)) {
      const frontKey = serverFieldMap[k] || k;
      if (typeof v === 'string') next[frontKey] = v;
    }
  }
  return next;
}

function friendlyHttpMessage(status, serverMessage) {
  if (typeof serverMessage === 'string' && serverMessage.trim()) return serverMessage;
  if (status === 413) return 'Your message is too large to send. Please shorten it and try again.';
  if (status === 415) return 'This form must send JSON. Please refresh the page and try again.';
  if (status === 403) return 'Request was blocked. If you use a separate front-end domain, CORS must be configured on the server.';
  if (status === 429) return 'Too many submissions. Please wait a few minutes and try again.';
  if (status === 503 || status === 502) return 'The server is temporarily unavailable. Please try again later.';
  if (status >= 500) return 'Something went wrong on our end. Please try again later.';
  if (status === 400 || status === 422) return 'Please check the form and try again.';
  return 'Something went wrong. Please try again.';
}

const ContactPage = () => {
  const [form, setForm] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitErrorDetail, setSubmitErrorDetail] = useState('');
  const [liveMsg, setLiveMsg] = useState('');

  const recaptchaRef = useRef(null);
  const honeypotRef = useRef(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!liveMsg) return undefined;
    const id = window.setTimeout(() => setLiveMsg(''), 8_000);
    return () => window.clearTimeout(id);
  }, [liveMsg]);

  const handleChange = e => {
    const { name, value } = e.target;
    if (submitError) {
      setSubmitError('');
      setSubmitErrorDetail('');
    }
    setForm(prev => {
      const next = { ...prev, [name]: value };
      if (touched[name]) {
        const msg = validateField(name, next);
        setErrors(pe => {
          const copy = { ...pe };
          if (msg) copy[name] = msg;
          else delete copy[name];
          return copy;
        });
      }
      return next;
    });
  };

  const handleBlur = e => {
    const { name } = e.target;
    if (!(name in INITIAL_STATE)) return;
    setTouched(prev => ({ ...prev, [name]: true }));
    setForm(current => {
      const msg = validateField(name, current);
      setErrors(prevE => {
        const copy = { ...prevE };
        if (msg) copy[name] = msg;
        else delete copy[name];
        return copy;
      });
      return current;
    });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (submittingRef.current) return;

    if (!RECAPTCHA_SITE_KEY) {
      setSubmitError(
        'The contact form is not configured (missing reCAPTCHA site key).'
      );
      setLiveMsg('Contact form is not configured.');
      return;
    }

    setSubmitError('');
    setSubmitErrorDetail('');
    const localErrs = validateAll(form);
    if (Object.keys(localErrs).length) {
      setErrors(localErrs);
      setTouched(prev => {
        const next = { ...prev };
        for (const k of Object.keys(localErrs)) next[k] = true;
        return next;
      });
      setLiveMsg('Please fix the errors in the form.');
      requestAnimationFrame(() =>
        scrollFirstErrorIntoView(Object.keys(localErrs))
      );
      return;
    }

    const token = recaptchaRef.current?.getValue();
    if (!token) {
      setErrors(prev => ({
        ...prev,
        recaptcha: 'Please complete the security verification below.',
      }));
      setLiveMsg('Security verification is required.');
      requestAnimationFrame(() => scrollFirstErrorIntoView(['recaptcha']));
      return;
    }

    const name = `${form.firstName.trim()} ${form.lastName.trim()}`.trim();
    const payload = {
      name,
      email: form.email.trim(),
      phone: form.phone.trim(),
      requestType: form.requestType,
      message: form.message.trim(),
      recaptchaToken: token,
      website: honeypotRef.current?.value ?? '',
    };

    submittingRef.current = true;
    setSubmitting(true);
    setErrors({});

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const res = await fetch(CONTACT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        /* non-JSON (PHP fatal HTML, 404 page, etc.) */
      }

      const mailOk = data.ok === true;

      if (!res.ok || !mailOk) {
        const merged = mapServerErrors(data.errors);
        if (Object.keys(merged).length) setErrors(merged);
        const msg =
          typeof data.message === 'string' && data.message.trim()
            ? data.message
            : friendlyHttpMessage(res.ok ? 500 : res.status, data.message);
        let detail =
          typeof data.detail === 'string' && data.detail.trim() ? data.detail.trim() : '';
        if (!detail && rawText && !rawText.trim().startsWith('{')) {
          const snippet = rawText.replace(/\s+/g, ' ').trim().slice(0, 160);
          detail = `HTTP ${res.status}. Server returned non-JSON: ${snippet || '(empty)'}. Open /api/ping.php to diagnose.`;
        } else if (!detail && res.status >= 500) {
          detail = `HTTP ${res.status}. Check public_html/api/logs/contact.log and upload api/vendor/ if missing. Try /api/ping.php`;
        }
        setSubmitError(msg);
        setSubmitErrorDetail(detail);
        setLiveMsg(detail ? `${msg} ${detail}` : msg);
        recaptchaRef.current?.reset();
        requestAnimationFrame(() => {
          const keys = Object.keys(merged);
          if (keys.length) scrollFirstErrorIntoView(keys);
          else {
            document.querySelector('.contact-form-alert')?.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
          }
        });
        return;
      }

      setSubmitted(true);
      setForm(INITIAL_STATE);
      setTouched({});
      setErrors({});
      recaptchaRef.current?.reset();
      setLiveMsg(
        typeof data.message === 'string'
          ? data.message
          : 'Your message has been sent.'
      );
    } catch (err) {
      const aborted = err?.name === 'AbortError';
      const msg = aborted
        ? 'The request took too long. Please check your connection and try again.'
        : 'We could not reach the server. Check your connection and try again.';
      setSubmitError(msg);
      setSubmitErrorDetail('');
      setLiveMsg(msg);
      recaptchaRef.current?.reset();
    } finally {
      window.clearTimeout(timeoutId);
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleSendAnother = () => {
    setSubmitted(false);
    setSubmitError('');
    setSubmitErrorDetail('');
    setErrors({});
    setTouched({});
    setLiveMsg('');
  };

  const messageLen = form.message.length;
  const messageOver = messageLen > MAX_MESSAGE;

  return (
    <>
      <SEO
        title="Contact Us"
        description="Schedule a free consultation with GearPoint Solutions. We help nonprofits and small businesses with Salesforce CRM, QuickBooks, and Digital Marketing."
      />
      <div className="contact-sr-only" aria-live="polite" aria-atomic="true">
        {liveMsg}
      </div>

      <div className="contact-header">
        <div className="container">
          <h1>Let's chat.</h1>
        </div>
      </div>

      <section className="contact-body">
        <div className="container">
          <div className="contact-inner">
            <div className="contact-form-wrap">
              <h2>Contact us via this form</h2>
              <p>
                Use the form below to tell us about your inquiry, and we'll call you
                back to schedule an appointment. Please be as detailed as possible.
              </p>

              {submitted ? (
                <div className="form-success">
                  <div className="form-success__icon" aria-hidden="true">
                    ✅
                  </div>
                  <h3>Message sent</h3>
                  <p>
                    Thank you for reaching out. We've received your message and will
                    get back to you shortly to schedule your free consultation.
                  </p>
                  <div className="form-success__actions">
                    <button
                      type="button"
                      className="btn btn--secondary btn--lg"
                      onClick={handleSendAnother}
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              ) : (
                <form className="contact-form" onSubmit={handleSubmit} noValidate>
                  {submitError && (
                    <div className="contact-form-alert" role="alert">
                      <p className="contact-form-alert__message">{submitError}</p>
                      {submitErrorDetail && (
                        <p className="contact-form-alert__detail">
                          <strong>Technical:</strong> {submitErrorDetail}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="contact-honeypot" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      ref={honeypotRef}
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      defaultValue=""
                    />
                  </div>

                  <div className="form-row">
                    <div
                      className={`form-group${errors.firstName ? ' form-group--error' : ''}`}
                    >
                      <label htmlFor="firstName">
                        First Name <span className="required">*</span>
                      </label>
                      <input
                        id="firstName"
                        name="firstName"
                        type="text"
                        value={form.firstName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Jane"
                        maxLength={MAX_FIRST}
                        aria-required="true"
                        aria-invalid={!!errors.firstName}
                        aria-describedby={
                          errors.firstName ? 'firstName-error' : undefined
                        }
                        disabled={submitting}
                      />
                      {errors.firstName && (
                        <span
                          id="firstName-error"
                          className="form-field-error"
                          role="status"
                        >
                          {errors.firstName}
                        </span>
                      )}
                    </div>
                    <div
                      className={`form-group${errors.lastName ? ' form-group--error' : ''}`}
                    >
                      <label htmlFor="lastName">
                        Last Name <span className="required">*</span>
                      </label>
                      <input
                        id="lastName"
                        name="lastName"
                        type="text"
                        value={form.lastName}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        placeholder="Doe"
                        maxLength={MAX_LAST}
                        aria-required="true"
                        aria-invalid={!!errors.lastName}
                        aria-describedby={
                          errors.lastName ? 'lastName-error' : undefined
                        }
                        disabled={submitting}
                      />
                      {errors.lastName && (
                        <span
                          id="lastName-error"
                          className="form-field-error"
                          role="status"
                        >
                          {errors.lastName}
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    className={`form-group${errors.email ? ' form-group--error' : ''}`}
                  >
                    <label htmlFor="email">
                      Email Address <span className="required">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="jane@organization.org"
                      maxLength={MAX_EMAIL}
                      autoComplete="email"
                      aria-required="true"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      disabled={submitting}
                    />
                    {errors.email && (
                      <span id="email-error" className="form-field-error" role="status">
                        {errors.email}
                      </span>
                    )}
                  </div>

                  <div
                    className={`form-group${errors.phone ? ' form-group--error' : ''}`}
                  >
                    <label htmlFor="phone">
                      Phone <span className="required">*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="(555) 000-0000"
                      maxLength={MAX_PHONE}
                      autoComplete="tel"
                      aria-required="true"
                      aria-invalid={!!errors.phone}
                      aria-describedby={errors.phone ? 'phone-error' : undefined}
                      disabled={submitting}
                    />
                    {errors.phone && (
                      <span id="phone-error" className="form-field-error" role="status">
                        {errors.phone}
                      </span>
                    )}
                  </div>

                  <div
                    className={`form-group${errors.requestType ? ' form-group--error' : ''}`}
                  >
                    <label htmlFor="requestType">
                      Request Type <span className="required">*</span>
                    </label>
                    <select
                      id="requestType"
                      name="requestType"
                      value={form.requestType}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-required="true"
                      aria-invalid={!!errors.requestType}
                      aria-describedby={
                        errors.requestType ? 'requestType-error' : undefined
                      }
                      disabled={submitting}
                    >
                      <option value="">Select an option</option>
                      {REQUEST_TYPES.map(rt => (
                        <option key={rt} value={rt}>
                          {rt}
                        </option>
                      ))}
                    </select>
                    {errors.requestType && (
                      <span
                        id="requestType-error"
                        className="form-field-error"
                        role="status"
                      >
                        {errors.requestType}
                      </span>
                    )}
                  </div>

                  <div
                    className={`form-group${errors.message || messageOver ? ' form-group--error' : ''}`}
                  >
                    <div className="form-group__label-row">
                      <label htmlFor="message">
                        Message <span className="required">*</span>
                      </label>
                      <span
                        className={`form-char-count${messageOver ? ' form-char-count--over' : ''}`}
                        aria-live="polite"
                      >
                        {messageLen.toLocaleString()} / {MAX_MESSAGE.toLocaleString()}
                      </span>
                    </div>
                    <textarea
                      id="message"
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Tell us about your organization and what you need…"
                      maxLength={MAX_MESSAGE}
                      aria-required="true"
                      aria-invalid={!!errors.message || messageOver}
                      aria-describedby={
                        errors.message || messageOver ? 'message-error' : undefined
                      }
                      disabled={submitting}
                    />
                    {(errors.message || messageOver) && (
                      <span id="message-error" className="form-field-error" role="status">
                        {errors.message ||
                          `Message must be at most ${MAX_MESSAGE} characters`}
                      </span>
                    )}
                  </div>

                  <div
                    id="contact-recaptcha"
                    className={`contact-recaptcha-wrap${errors.recaptcha ? ' contact-recaptcha-wrap--error' : ''}`}
                  >
                    <span className="contact-recaptcha-label" id="recaptcha-label">
                      Security verification <span className="required">*</span>
                    </span>
                    {RECAPTCHA_SITE_KEY ? (
                      <ReCAPTCHA
                        ref={recaptchaRef}
                        sitekey={RECAPTCHA_SITE_KEY}
                        onChange={() => {
                          if (errors.recaptcha) {
                            setErrors(prev => {
                              const copy = { ...prev };
                              delete copy.recaptcha;
                              return copy;
                            });
                          }
                        }}
                        aria-labelledby="recaptcha-label"
                      />
                    ) : (
                      <p className="form-field-error">
                        reCAPTCHA is not configured for this build.
                      </p>
                    )}
                    {errors.recaptcha && (
                      <span
                        id="recaptcha-error"
                        className="form-field-error"
                        role="status"
                      >
                        {errors.recaptcha}
                      </span>
                    )}
                  </div>

                  <div className="form-submit">
                    <button
                      type="submit"
                      className="btn btn--primary btn--lg"
                      disabled={submitting || !RECAPTCHA_SITE_KEY}
                      aria-busy={submitting}
                    >
                      {submitting ? 'Sending…' : 'Submit'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="contact-info">
              <div className="contact-info-block">
                <h4>📍 Location</h4>
                <p>{SITE_ADDRESS}</p>
              </div>
              <div className="contact-info-block">
                <h4>✉ Contact</h4>
                <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ContactPage;
