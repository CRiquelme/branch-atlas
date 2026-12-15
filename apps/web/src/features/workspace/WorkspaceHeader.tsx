import { Activity, Check, ChevronDown, CirclePlus, PanelsTopLeft } from 'lucide-react';
import type { Project, ProjectTree } from '@branchatlas/shared';
import type { MouseEvent } from 'react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import type { WorkspaceHeaderProps } from '../../types/index.js';
import { useSelectedProjectView } from '../tree/useSelectedProjectView.js';

export function WorkspaceHeader(props: WorkspaceHeaderProps) {
  const [view, selectView] = useSelectedProjectView();
  const proposal = view === 'canvas' ? 'canvas' : 'instrument';
  const handleCreateProject = (event: MouseEvent<HTMLButtonElement>) =>
    props.onCreateProject(event.currentTarget);
  return (
    <header className="topbar">
      <a className="brand" href="#" aria-label={messages.brandHome}>
        <span className="brand-mark">
          <PanelsTopLeft size={18} />
        </span>
        <span className="brand-name">{messages.brandName}</span>
      </a>
      {renderProjectSwitcher(props)}
      {renderGlobalActivity(props.roadmapEstado)}
      {renderProposalSwitcher(proposal, (nextProposal) =>
        selectView(nextProposal === 'canvas' ? 'canvas' : view === 'canvas' ? 'status' : view),
      )}
      <Button
        variant="primary"
        aria-label={messages.newProject}
        disabled={props.busy}
        onClick={handleCreateProject}
      >
        <CirclePlus size={16} /> <span className="new-project-label">{messages.newProject}</span>
      </Button>
    </header>
  );
}

function renderProjectSwitcher({
  projects,
  selectedProjectId,
  tree,
  busy,
  onSelectProject,
}: WorkspaceHeaderProps) {
  return (
    <div className="project-switcher">
      <select
        aria-label={messages.projectSelector}
        value={selectedProjectId}
        disabled={busy || projects.length === 0}
        onChange={(event) => onSelectProject(event.currentTarget.value)}
      >
        {projects.length === 0 ? <option value="">{messages.noProjects}</option> : null}
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name} · {getProjectState(project, selectedProjectId, tree)}
          </option>
        ))}
      </select>
      <ChevronDown className="project-switcher-chevron" size={15} aria-hidden="true" />
    </div>
  );
}

function renderGlobalActivity(roadmapEstado: WorkspaceHeaderProps['roadmapEstado']) {
  if (roadmapEstado.status === 'error') {
    return (
      <div
        className="global-activity is-error"
        aria-label={messages.estadoErrorLabel}
        role="status"
      >
        <Activity size={16} aria-hidden="true" />
        <span className="activity-indicator is-error" aria-hidden="true" />
        <span>{messages.estadoErrorShort}</span>
      </div>
    );
  }
  if (roadmapEstado.status === 'loading') {
    return (
      <div className="global-activity" aria-label={messages.estadoLoading} role="status">
        <Activity size={16} aria-hidden="true" />
        <span className="activity-indicator is-loading" aria-hidden="true" />
        <span>{messages.estadoLoadingShort}</span>
      </div>
    );
  }
  const count = roadmapEstado.data.activas.length;
  const label = count > 0 ? messages.activeAgents(count) : messages.noActiveAgents;
  return (
    <div className="global-activity" aria-label={label} role="status">
      <Activity size={16} aria-hidden="true" />
      <span className={`activity-indicator${count > 0 ? ' is-active' : ''}`} aria-hidden="true" />
      <span>{label}</span>
      {count > 0 ? <span className="activity-live-label">{messages.liveActivity}</span> : null}
    </div>
  );
}

function renderProposalSwitcher(
  proposal: 'instrument' | 'canvas',
  setProposal: (proposal: 'instrument' | 'canvas') => void,
) {
  return (
    <div className="proposal-switcher" role="group" aria-label={messages.proposalSelector}>
      <button
        type="button"
        aria-pressed={proposal === 'instrument'}
        className={proposal === 'instrument' ? 'selected' : ''}
        onClick={() => setProposal('instrument')}
      >
        {proposal === 'instrument' ? <Check size={14} aria-hidden="true" /> : null}
        {messages.instrument}
      </button>
      <button
        type="button"
        aria-pressed={proposal === 'canvas'}
        className={proposal === 'canvas' ? 'selected' : ''}
        onClick={() => setProposal('canvas')}
      >
        {proposal === 'canvas' ? <Check size={14} aria-hidden="true" /> : null}
        {messages.canvas}
      </button>
    </div>
  );
}

function getProjectState(project: Project, selectedProjectId: string, tree: ProjectTree | null) {
  if (
    project.id === selectedProjectId &&
    tree?.branches.some((branch) => branch.tasks.some((task) => task.status === 'blocked'))
  )
    return messages.projectBlocked;
  if (project.id === selectedProjectId) return messages.projectActive;
  return messages.projectNoAgents;
}
