import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { scrollToElement } from '../utils/scroll';

const navItems = [
  { id: 'about', label: 'About' },
  { id: 'experience-work', label: 'Work' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' }
];

const Header = ({ isWorkPage = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDarkTheme(true);
      document.body.classList.add('dark-theme');
    }
  }, []);

  useEffect(() => {
    const target = location.state?.scrollTarget;
    if (!isWorkPage && target) {
      scrollToElement(target);
    }
  }, [isWorkPage, location.state]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
    if (!isDarkTheme) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleNavClick = (event, sectionId) => {
    event.preventDefault();
    setIsMenuOpen(false);
    if (isWorkPage) {
      navigate('/', { state: { scrollTarget: sectionId } });
      return;
    }
    scrollToElement(sectionId);
  };

  return (
    <header>
      <div className="container">
        <Link className="logo" to="/" aria-label="Vaibhav Jain home">
          <h1>Vaibhav<span>Jain</span></h1>
        </Link>
        <nav>
          <ul className={`nav-links ${isMenuOpen ? 'active' : ''}`}>
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(event) => handleNavClick(event, item.id)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="nav-controls">
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); toggleTheme(); }}
              className="theme-toggle-btn"
              title={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkTheme ? (
                <i className="fas fa-sun"></i>
              ) : (
                <i className="fas fa-moon"></i>
              )}
            </button>
            <div className={`hamburger ${isMenuOpen ? 'active' : ''}`} onClick={toggleMenu}>
              <span className="bar"></span>
              <span className="bar"></span>
              <span className="bar"></span>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;