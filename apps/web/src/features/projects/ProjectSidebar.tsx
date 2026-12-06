import { CirclePlus } from "lucide-react";
import type { Project } from "@branchatlas/shared";

type ProjectSidebarProps = {
  projects: Project[];
  selectedProjectId: string;
  loading: boolean;
  busy: boolean;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (trigger: HTMLElement) => void;
};

export function ProjectSidebar({
  projects,
  selectedProjectId,
  loading,
  busy,
  onSelectProject,
  onCreateProject,
}: ProjectSidebarProps) {
  return (
    <aside className="sidebar">
      <div className="side-label">ESPACIOS</div>
      <div className="project-list">
        {projects.map((project) => (
          <button
            key={project.id}
            className={`project-link ${project.id === selectedProjectId ? "selected" : ""}`}
            disabled={busy}
            onClick={() => onSelectProject(project.id)}
          >
            <span className="project-dot" />
            {project.name}
          </button>
        ))}
        {projects.length === 0 && !loading && (
          <p className="sidebar-empty">Tus proyectos aparecerán aquí.</p>
        )}
      </div>
      <button
        className="side-create"
        disabled={busy}
        onClick={(event) => onCreateProject(event.currentTarget)}
      >
        <CirclePlus size={15} /> Crear proyecto
      </button>
      <div className="sidebar-footer">
        <span className="status-light" /> Datos guardados en este espacio
      </div>
    </aside>
  );
}
