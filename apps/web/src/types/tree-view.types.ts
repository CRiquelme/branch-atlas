import type { ProjectTree, TaskStatus } from '@branchatlas/shared';

export type SelectedNode = { kind: 'branch'; id: string } | { kind: 'task'; id: string } | null;
export type BranchSectionStatus = 'active' | 'pending' | 'completed';
export type BranchStatusSignals = { openPullRequest?: boolean; merged?: boolean };
export type ProjectView = 'status' | 'tree' | 'goal' | 'canvas';
export type BranchFilter = 'all' | 'root' | 'child';
export type ExplorationOptions = {
  query?: string | undefined;
  branchFilter?: BranchFilter | undefined;
};
export type ExplorationControlState = {
  branches: ProjectTree['branches'];
  query: [string, (value: string) => void];
  branchFilter: [BranchFilter, (value: BranchFilter) => void];
  focusBranchId: [string, (value: string) => void];
  compact: [boolean, (value: boolean) => void];
  onToggleAll: () => void;
};
export type ProjectAlternateViewProps = {
  view: 'tree' | 'goal';
  tree: ProjectTree;
  busy: boolean;
  collapsedBranchIds: Set<string>;
  selectedNode: SelectedNode;
  onSelectNode: (node: SelectedNode) => void;
  onToggleBranch: (branchId: string) => void;
  onCreateChildBranch: (branchId: string, trigger: HTMLElement) => void;
  onCreateTask: (branchId: string, trigger: HTMLElement) => void;
  onOpenBranch: (branchId: string) => void;
  onOpenTask: (taskId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  focusContextIds?: Set<string> | undefined;
};
export type ProjectViewContentProps = Omit<ProjectAlternateViewProps, 'view'> &
  ExplorationOptions & {
    focusBranchId?: string;
    compact?: boolean;
    focusContextIds?: Set<string> | undefined;
  };
export type ProjectTreeItemsProps = Pick<
  ProjectAlternateViewProps,
  | 'tree'
  | 'busy'
  | 'collapsedBranchIds'
  | 'selectedNode'
  | 'onSelectNode'
  | 'onToggleBranch'
  | 'onCreateChildBranch'
  | 'onCreateTask'
  | 'onOpenBranch'
  | 'onOpenTask'
  | 'onUpdateTaskStatus'
> &
  Pick<ProjectViewContentProps, 'query' | 'branchFilter' | 'focusBranchId' | 'compact'>;
export type ProjectGoalBranchProps = Omit<ProjectAlternateViewProps, 'view'> & {
  branch: ProjectTree['branches'][number];
};
export type ProjectStatusSectionsProps = Pick<
  ProjectAlternateViewProps,
  | 'tree'
  | 'busy'
  | 'collapsedBranchIds'
  | 'selectedNode'
  | 'onSelectNode'
  | 'onToggleBranch'
  | 'onCreateChildBranch'
  | 'onCreateTask'
  | 'onOpenBranch'
  | 'onOpenTask'
  | 'onUpdateTaskStatus'
> & { focusContextIds?: Set<string> | undefined };
