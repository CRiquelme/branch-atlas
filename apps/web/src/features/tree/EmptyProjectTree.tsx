import { CirclePlus, GitBranch } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { ProjectTreeReadyProps } from '../../types/index.js';

export function EmptyProjectTree({ busy, onCreateRootBranch }: ProjectTreeReadyProps) {
  return (
    <div className="empty-tree">
      <div className="empty-icon">
        <GitBranch />
      </div>
      <h2>{messages.noBranchHeading}</h2>
      <p>{messages.noBranchDescription}</p>
      <Button
        variant="primary"
        disabled={busy}
        onClick={(event) => onCreateRootBranch(event.currentTarget)}
      >
        <CirclePlus size={16} /> {messages.createFirstBranch}
      </Button>
    </div>
  );
}
