import { CirclePlus, PanelsTopLeft } from "lucide-react";
import type { MouseEvent } from "react";
import { Button } from "../../components/ui/button.js";
import { messages } from "../../i18n/es.js";
import type { WorkspaceHeaderProps } from "../../types/index.js";

export function WorkspaceHeader({
  busy,
  onCreateProject,
}: WorkspaceHeaderProps) {
  const handleCreateProject = (event: MouseEvent<HTMLButtonElement>) =>
    onCreateProject(event.currentTarget);
  return (
    <header className="topbar">
      <a className="brand" href="#" aria-label={messages.brandHome}>
        <span className="brand-mark">
          <PanelsTopLeft size={18} />
        </span>
        {messages.brandName}
      </a>
      <span className="topbar-note">
        {messages.headerNote}
      </span>
      <Button
        variant="primary"
        disabled={busy}
        onClick={handleCreateProject}
      >
        <CirclePlus size={16} /> {messages.newProject}
      </Button>
    </header>
  );
}
