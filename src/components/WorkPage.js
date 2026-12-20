import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from './Header';
import portfolioData from '../data/portfolio.json';
import projectImages from '../data/projectImages';

const projects = portfolioData.projects.map((project) => ({
  ...project,
  image: projectImages[project.name],
  isThreeDOrGame: project.technologies.some((technology) =>
    /\b(3d|game|unity|unreal)\b/i.test(technology)
  )
}));

const projectLabel = (project) => {
  if (project.name === 'VA-task-executor') {
    return 'Automation';
  }
  if (project.name === 'Drag_drop_swipe') {
    return 'Drag / Drop / Swipe · Open source';
  }
  if (project.name === 'Vehicle Traffic Monitoring and Analysis') {
    return 'AI · Web development';
  }
  if (project.name === 'ClayArts') {
    return 'E-commerce · Web development';
  }
  return 'Software';
};

const WorkPage = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedProject = searchParams.get('project');
  const selectedProject = projects.find((project) => project.name === requestedProject);

  const filteredProjects = projects.filter((project) => {
    if (activeFilter === 'software') {
      return !project.isThreeDOrGame;
    }
    if (activeFilter === '3d-games') {
      return project.isThreeDOrGame;
    }
    return true;
  });

  useEffect(() => {
    if (!selectedProject) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSearchParams({}, { replace: true });
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProject, setSearchParams]);

  const closeProject = () => setSearchParams({}, { replace: true });

  return (
    <>
      <Header isWorkPage />
      <main className="work-page">
        <section className="work-page-hero">
          <div className="container">
            <h1>My work</h1>
            <p className="work-page-description">
              A collection of products, projects and creative experiments.
            </p>
          </div>
        </section>

        <section id="work-projects" className="work-projects-section">
          <div className="container">
            <div className="work-projects-heading">
              <h2>{filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}</h2>
              <div className="work-project-filters" aria-label="Filter projects">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'software', label: 'Software' },
                  { id: '3d-games', label: '3D & games' }
                ].map((filter) => (
                  <button
                    type="button"
                    key={filter.id}
                    className={activeFilter === filter.id ? 'active' : ''}
                    aria-pressed={activeFilter === filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredProjects.length > 0 ? (
              <div className="work-project-grid">
                {filteredProjects.map((project) => (
                  <button
                    type="button"
                    className="work-project-card"
                    key={project.name}
                    onClick={() => setSearchParams({ project: project.name })}
                    aria-label={`Open ${project.name} project details`}
                  >
                    <span className="work-project-image">
                      <img src={project.image} alt="" loading="lazy" />
                    </span>
                    <span className="work-project-card-content">
                      <span className="work-project-label">{projectLabel(project)}</span>
                      <span className="work-project-title">{project.name}</span>
                      <span className="work-project-description">{project.description}</span>
                      <span className="work-project-tags">
                        {project.technologies.slice(0, 3).map((technology) => (
                          <span key={`${project.name}-${technology}`}>{technology}</span>
                        ))}
                      </span>
                      <span className="work-project-card-link">View project <span aria-hidden="true">→</span></span>
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="work-project-empty">
                <h3>No projects to show in this category yet.</h3>
                <p>Explore the software projects in the meantime.</p>
                <button type="button" className="btn btn-primary" onClick={() => setActiveFilter('software')}>
                  Explore software projects
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="work-page-cta">
          <div className="container">
            <p>Have something in mind?</p>
            <h2>Let’s make something useful together.</h2>
            <Link
              className="btn btn-secondary"
              to="/"
              state={{ scrollTarget: 'contact' }}
            >
              Connect with me
            </Link>
          </div>
        </section>

        {selectedProject && (
          <div
            className="work-project-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeProject();
              }
            }}
          >
            <section
              className="work-project-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="work-project-modal-title"
            >
              <div className="work-project-modal-image">
                <img src={selectedProject.image} alt="" />
              </div>
              <div className="work-project-modal-content">
                <h2 id="work-project-modal-title">{selectedProject.name}</h2>
                <p className="work-project-modal-description">{selectedProject.description}</p>
                <div className="work-project-tags">
                  {selectedProject.technologies.map((technology) => (
                    <span key={`${selectedProject.name}-${technology}`}>{technology}</span>
                  ))}
                </div>
                <div className="work-project-modal-actions">
                  {typeof selectedProject.link === 'string' && (
                    <a
                      className="btn btn-primary"
                      href={selectedProject.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit project
                    </a>
                  )}
                  <button type="button" className="btn btn-secondary" onClick={closeProject}>Close</button>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </>
  );
};

export default WorkPage;
