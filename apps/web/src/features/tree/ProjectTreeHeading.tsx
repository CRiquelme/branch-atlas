import { GitBranch } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { ProjectTreeReadyProps } from '../../types/index.js';

export function ProjectTreeHeading({ tree, busy, onCreateRootBranch }: ProjectTreeReadyProps) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{messages.projectHeading}</div>
        <h1>{tree.project.name}</h1>
        {tree.project.description ? (
          <p className="project-description">{tree.project.description}</p>
        ) : null}
      </div>
      <Button disabled={busy} onClick={(event) => onCreateRootBranch(event.currentTarget)}>
        <GitBranch size={16} /> {messages.newBranch}
      </Button>
    </div>
  );
}
