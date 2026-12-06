import { CirclePlus, PanelsTopLeft } from "lucide-react";
import { Button } from "../../ui/button.js";

type WorkspaceHeaderProps = {
  busy: boolean;
  onCreateProject: (trigger: HTMLElement) => void;
};

export function WorkspaceHeader({
  busy,
  onCreateProject,
}: WorkspaceHeaderProps) {
  return (
    <header className="topbar">
      <a className="brand" href="#" aria-label="BranchAtlas inicio">
        <span className="brand-mark">
          <PanelsTopLeft size={18} />
        </span>
        BranchAtlas
      </a>
      <span className="topbar-note">
        Un mapa claro para el trabajo en curso
      </span>
      <Button
        variant="primary"
        disabled={busy}
        onClick={(event) => onCreateProject(event.currentTarget)}
      >
        <CirclePlus size={16} /> Nuevo proyecto
      </Button>
    </header>
  );
}
