import React, { useState, useMemo } from 'react';
import { FolderGit2, Info, ExternalLink } from 'lucide-react';
import { FilterPanel } from '../components/FilterPanel';
import { ProjectCard } from '../components/ProjectCard';
import { EmptyState } from '../components/StateFeedback';
import { DemoModal } from '../components/DemoModal';
import { PROJECTS, PROJECT_CATEGORIES } from '../data/projects';
import { matchesQuery, getSafeExternalUrl } from '../utils/filters';

export function ProjectsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null);

  const filteredProjects = useMemo(() => {
    return PROJECTS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      return matchesQuery(searchQuery, [
        item.title,
        item.description,
        item.category,
        item.stack,
        item.author,
      ]);
    });
  }, [category, searchQuery]);

  const hasActiveFilters = Boolean(searchQuery.trim()) || category !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setCategory('All');
  };

  return (
    <>
      <header className="page-header">
        <div className="container">
          <div className="page-header__eyebrow">
            <FolderGit2 size={15} aria-hidden="true" />
            Project Showcase
          </div>
          <h1 className="page-header__title">Student Technical Projects</h1>
          <p className="page-header__subtitle">
            Explore sample student-built applications, cloud automation templates, and data
            pipelines across modern tech stacks.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container">
          <div className="demo-notice" role="note">
            <div className="demo-notice__content">
              <Info size={18} aria-hidden="true" />
              <span>
                <strong>Demo Showcase:</strong> Sample student projects are shown here until real
                student project submissions are connected via a backend.
              </span>
            </div>
          </div>

          <FilterPanel
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Search projects by title, stack (React, Terraform, Python)..."
            categories={PROJECT_CATEGORIES}
            selectedCategory={category}
            onCategoryChange={setCategory}
            totalCount={PROJECTS.length}
            filteredCount={filteredProjects.length}
            onReset={resetFilters}
            hasActiveFilters={hasActiveFilters}
          />

          {filteredProjects.length === 0 ? (
            <EmptyState
              title="No matching demo projects"
              description="Try another technology keyword or switch the project category."
              onAction={resetFilters}
            />
          ) : (
            <div className="grid-3">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onPreview={setSelectedProject}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <DemoModal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title || ''}
        subtitle={selectedProject ? `By ${selectedProject.author}` : ''}
        badge={<span className="badge badge--demo">Demo Project Preview</span>}
        footer={
          <>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => setSelectedProject(null)}
            >
              Close
            </button>
            {selectedProject && getSafeExternalUrl(selectedProject.githubUrl) && (
              <a
                href={getSafeExternalUrl(selectedProject.githubUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary btn--sm"
              >
                Explore Topic on GitHub
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            )}
          </>
        }
      >
        {selectedProject && (
          <>
            <p>{selectedProject.description}</p>
            <div>
              <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--color-navy-900)' }}>
                Tech Stack:
              </strong>
              <div className="domain-card__tags" style={{ marginTop: '0.45rem' }}>
                {selectedProject.stack.map((tech) => (
                  <span key={tech} className="tech-tag">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
            <div
              style={{
                padding: '0.85rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-secondary)',
              }}
            >
              <strong>Showcase Status:</strong>{' '}
              {selectedProject.liveDemoUrl
                ? 'Interactive demo preview placeholder. Connect a deployed URL when real student projects are onboarded.'
                : 'No live deployment URL attached; repository/architecture reference only.'}
            </div>
          </>
        )}
      </DemoModal>
    </>
  );
}
