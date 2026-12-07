import { CirclePlus } from 'lucide-react';
import type { MouseEvent } from 'react';
import type { ProjectSidebarProps } from '../../types/index.js';
import { messages } from '../../i18n/es.js';
import { Button } from '../../components/ui/button.js';

export function ProjectSidebar({
  projects,
  selectedProjectId,
  loading,
  busy,
  onSelectProject,
  onCreateProject,
}: ProjectSidebarProps) {
  const handleCreateProject = (event: MouseEvent<HTMLButtonElement>) =>
    onCreateProject(event.currentTarget);
  return (
    <aside className="sidebar">
      <div className="side-label">
        <span>{messages.spaces}</span>
        <p>{messages.spacesHelp}</p>
      </div>
      <div className="project-list">
        {projects.map((project) => {
          const handleSelectProject = () => onSelectProject(project.id);
          return (
            <Button
              key={project.id}
              className={`project-link ${project.id === selectedProjectId ? 'selected' : ''}`}
              disabled={busy}
              onClick={handleSelectProject}
            >
              <span className="project-dot" />
              {project.name}
            </Button>
          );
        })}
        {projects.length === 0 && !loading ? (
          <p className="sidebar-empty">{messages.projectsAppearHere}</p>
        ) : null}
      </div>
      <Button className="side-create" disabled={busy} onClick={handleCreateProject}>
        <CirclePlus size={15} /> {messages.createProject}
      </Button>
      <div className="sidebar-footer">
        <span className="status-light" /> {messages.savedHere}
      </div>
    </aside>
  );
}
