import React from 'react';
import { Link } from 'react-router-dom';
import portfolioData from '../data/portfolio.json';
import workData from '../data/work.json';
import projectImages from '../data/projectImages';
import logoMark from '../assets/logo-mark.png';

const featuredProjectNames = new Set([
  'ClayArts',
  'Drag_drop_swipe',
  'CLIBrowser',
  'Vehicle Traffic Monitoring and Analysis'
]);

const formatDate = (dateStr) => {
  if (!dateStr) {
    return '';
  }

  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) {
    return dateStr;
  }

  return date.toLocaleString('en-US', { month: 'short', year: 'numeric' });
};

const formatDateRange = (item) => {
  const start = formatDate(item.startDate);
  const end = item.ongoing ? 'Present' : formatDate(item.endDate);
  return [start, end].filter(Boolean).join(' - ');
};

const experience = workData.timeline.find(
  (item) => item.type?.toLowerCase() === 'exp'
);

const featuredProjects = portfolioData.projects
  .filter((project) => featuredProjectNames.has(project.name))
  .map((project) => ({
    id: `project-${project.name}`,
    title: project.name === 'Drag_drop_swipe' ? 'draggrid' : project.name,
    image: projectImages[project.name],
    projectName: project.name
  }));

const ExperienceAndWork = () => {
  return (
    <section id="experience-work" className="experience-work-section">
      <div className="container">
        <div className="section-header">
          <h2>The Workbench</h2>
          <div className="underline"></div>
          <p className="experience-work-intro">
            Roles, products and experiments I have worked on.
          </p>
        </div>

        <div className="experience-work-grid">
          {experience && (
            <article className="experience-work-card">
              <div className="experience-work-role-art" aria-hidden="true">
                <img src={logoMark} alt="" />
              </div>
              <div className="experience-work-card-content">
                <div className="experience-work-meta">
                  <span className="experience-work-label">{experience.company}</span>
                  <span className="experience-work-date">{formatDateRange(experience)}</span>
                </div>
                <h3>{experience.title}</h3>
                <p>{experience.description}</p>
                <div className="experience-work-tags">
                  {(experience.tags || []).slice(0, 4).map((tag) => (
                    <span key={`${experience.id}-${tag}`}>{tag}</span>
                  ))}
                </div>
              </div>
            </article>
          )}

          <Link
            to="/work"
            className="experience-work-project-gallery"
            aria-label="Explore all projects"
          >
            <div className="experience-work-gallery-heading">
              <div>
                <p className="experience-work-gallery-eyebrow">Project Gallery</p>
                <h3>Selected Works &amp; Experiments</h3>
                <p>Explore the complete project collection.</p>
              </div>
            </div>
            <div className="experience-work-project-grid">
              {featuredProjects.map((project) => (
                <div
                  key={project.id}
                  className="experience-work-project-tile"
                >
                  <img src={project.image} alt="" loading="lazy" />
                  <span>{project.title}</span>
                </div>
              ))}
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default ExperienceAndWork;
