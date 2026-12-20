import React, { useState } from 'react';
import { dispatchNotification } from '../utils/discordNotifications';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [contactWebsite, setContactWebsite] = useState('');
  const [newsletterWebsite, setNewsletterWebsite] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [isNewsletterSubmitting, setIsNewsletterSubmitting] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      await dispatchNotification({
        type: 'contact',
        payload: { ...formData, website: contactWebsite }
      });

      setSubmitMessage('Your message has been submitted.');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setContactWebsite('');
    } catch (error) {
      console.error('Error sending message:', error);
      setSubmitMessage('Could not send your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;

    setIsNewsletterSubmitting(true);
    setNewsletterMessage('');
    try {
      await dispatchNotification({
        type: 'subscriber',
        payload: { email: newsletterEmail, website: newsletterWebsite }
      });

      setNewsletterEmail('');
      setNewsletterWebsite('');
      setNewsletterMessage('Your signup request has been submitted.');
    } catch (error) {
      console.error('Error subscribing to newsletter:', error);
      setNewsletterMessage('Could not submit your signup. Please try again.');
    } finally {
      setIsNewsletterSubmitting(false);
    }
  };

  return (
    <>
      <section id="contact" className="contact">
        <div className="container">
          <div className="section-header">
            <h2>Contact Me</h2>
            <div className="underline"></div>
          </div>
          <div className="contact-content">
            <div className="contact-info">
              <h3>Get In Touch</h3>
              <p>Feel free to reach out to me for any questions or opportunities. I'm always open to discussing new projects, creative ideas, or opportunities to be part of your vision.</p>
              <div className="contact-details">
                <div className="contact-item">
                  <i className="fas fa-map-marker-alt"></i>
                  <div>
                    <h4>Location</h4>
                    <span>Bangalore, Karnataka, India</span >
                  </div>
                </div>
                <div className="contact-item">
                  <i className="fas fa-envelope"></i>
                  <div>
                    <h4>Email</h4>
                    <a href="mailto:vaibhavjain.vjv@gmail.com">vaibhavjain.vjv@gmail.com</a>
                  </div>
                </div>
                <div className="contact-item">
                  <i className="fas fa-globe"></i>
                  <div>
                    <h4>Website</h4>
                    <a href="https://vaibhav-jain.me">Portfolio</a>
                  </div>
                </div>
              </div>
              <div className="social-links">
                <a href="https://x.com/why_bhav_v"><i className="fab fa-twitter"></i></a>
                <a href="https://www.instagram.com/whybhav_o_o/"><i className="fab fa-instagram"></i></a>
                <a href="https://www.linkedin.com/in/vaibhavjain-/"><i className="fab fa-linkedin-in"></i></a>
                <a href="https://github.com/v-aibha-v-jain"><i className="fab fa-github"></i></a>
              </div>
            </div>
            <div className="contact-form">
              <h3>Send Me a Message</h3>
              <p className="submission-notice">
                Your message and contact details are sent to the Portfolio Discord server for notifications.
              </p>
              <form onSubmit={handleContactSubmit}>
                <div className="honeypot-field" aria-hidden="true">
                  <label htmlFor="contact-website">Leave this field empty</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex="-1"
                    autoComplete="off"
                    value={contactWebsite}
                    onChange={(e) => setContactWebsite(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Your Name"
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Your Email"
                    required
                  />
                </div>
                <div className="form-group">
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder="Subject"
                    required
                  />
                </div>
                <div className="form-group">
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Your Message"
                    required
                  ></textarea>
                </div>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
                {submitMessage && <p className="submit-message" aria-live="polite">{submitMessage}</p>}
              </form>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="container">
          <div className="footer-content">
            <div className="footer-logo">
              <h2>Vaibhav<span>Jain</span></h2>
              <p>Product Engineer</p>
            </div>
            <div className="footer-newsletter">
              <h3>Newsletter</h3>
              <p>Subscribe to my newsletter for updates</p>
              <p className="submission-notice">
                Your email is sent to the Portfolio Discord server for notifications.
              </p>
              <form onSubmit={handleNewsletterSubmit} className="newsletter-form">
                <div className="honeypot-field" aria-hidden="true">
                  <label htmlFor="newsletter-website">Leave this field empty</label>
                  <input
                    id="newsletter-website"
                    name="website"
                    type="text"
                    tabIndex="-1"
                    autoComplete="off"
                    value={newsletterWebsite}
                    onChange={(e) => setNewsletterWebsite(e.target.value)}
                  />
                </div>
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Your Email"
                  required
                  disabled={isNewsletterSubmitting}
                />
                <button type="submit" disabled={isNewsletterSubmitting}>
                  <i className="fas fa-paper-plane"></i>
                </button>
              </form>
              {newsletterMessage && <p className="submit-message" aria-live="polite">{newsletterMessage}</p>}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Contact;