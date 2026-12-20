import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './App.css';
import './Portfolio.css';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import ExperienceAndWork from './components/ExperienceAndWork';
import Certificates from './components/Certificates';
import Contact from './components/Contact';
import CustomCursor from './components/CustomCursor';
import KnightSprite from './components/KnightSprite';
import WorkPage from './components/WorkPage';

const ScrollToTop = () => {
  const { pathname, state } = useLocation();

  useEffect(() => {
    if (!state?.scrollTarget) {
      window.scrollTo(0, 0);
    }
  }, [pathname, state]);

  return null;
};

const PortfolioPage = () => {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('portfolio-scroll-snap');

    return () => root.classList.remove('portfolio-scroll-snap');
  }, []);

  return (
    <>
      <Header />
      <Hero />
      <About />
      <ExperienceAndWork />
      <Certificates />
      <Contact />
    </>
  );
};

function App() {
  return (
    <Router>
      <div className="App">
        <CustomCursor />
        <KnightSprite />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<PortfolioPage />} />
          <Route path="/work" element={<WorkPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
