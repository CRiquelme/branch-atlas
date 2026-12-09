import type { Project, ProjectTree, Task, TaskStatus } from '@branchatlas/shared';
import type { useProjectMutations } from '../features/projects/hooks/useProjectMutations.js';
import type { useWorkspace } from '../features/workspace/useWorkspace.js';

export type {
  ApiError,
  Branch,
  CreateBranchInput,
  CreateProjectInput,
  CreateTaskInput,
  Project,
  ProjectTree,
  Task,
  TaskStatus,
} from '@branchatlas/shared';

export type CreationTarget =
  | { kind: 'project' }
  | { kind: 'root-branch' }
  | { kind: 'child-branch'; parentBranchId: string }
  | { kind: 'task'; branchId: string };

export type BranchSectionStatus = 'active' | 'pending' | 'completed';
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
export type ProjectAlternateViewProps = Pick<
  ProjectTreeReadyProps,
  | 'busy'
  | 'collapsedBranchIds'
  | 'onToggleBranch'
  | 'onCreateChildBranch'
  | 'onCreateTask'
  | 'onOpenBranch'
  | 'onUpdateTaskStatus'
> & { view: 'tree' | 'goal'; tree: ProjectTree; focusContextIds?: Set<string> | undefined };
export type ProjectViewContentProps = Omit<ProjectAlternateViewProps, 'view'> &
  ExplorationOptions & {
    focusBranchId?: string;
    compact?: boolean;
    focusContextIds?: Set<string> | undefined;
  };
export type ProjectTreeItemsProps = Pick<
  ProjectTreeReadyProps,
  | 'tree'
  | 'busy'
  | 'collapsedBranchIds'
  | 'onToggleBranch'
  | 'onCreateChildBranch'
  | 'onCreateTask'
  | 'onOpenBranch'
  | 'onUpdateTaskStatus'
> &
  Pick<ProjectViewContentProps, 'query' | 'branchFilter' | 'focusBranchId' | 'compact'>;
export type ProjectGoalBranchProps = Omit<ProjectAlternateViewProps, 'view'> & {
  branch: ProjectTree['branches'][number];
};
export type BranchStatusSignals = { openPullRequest?: boolean; merged?: boolean };

export type CreationFormValues =
  | { kind: 'project'; name: string; description?: string }
  | { kind: 'branch'; name: string; description: string; parentBranchId: string | null }
  | { kind: 'task'; branchId: string; title: string; description?: string };

export type ProjectSidebarProps = {
  projects: Project[];
  selectedProjectId: string;
  loading: boolean;
  busy: boolean;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (trigger: HTMLElement) => void;
};

export type WorkspaceHeaderProps = {
  busy: boolean;
  projects: Project[];
  selectedProjectId: string;
  tree: ProjectTree | null;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (trigger: HTMLElement) => void;
};

export type ProjectTreeViewProps = {
  tree: ProjectTree | null;
  loading: boolean;
  initialLoadError: boolean;
  error: string;
  busy: boolean;
  collapsedBranchIds: Set<string>;
  onToggleBranch: (branchId: string) => void;
  onCreateRootBranch: (trigger: HTMLElement) => void;
  onCreateProject: (trigger: HTMLElement) => void;
  onCreateChildBranch: (branchId: string, trigger: HTMLElement) => void;
  onCreateTask: (branchId: string, trigger: HTMLElement) => void;
  onOpenBranch: (branchId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onRetry: () => void;
  onDismissError: () => void;
};

export type BranchNodeProps = {
  branch: ProjectTree['branches'][number];
  branches: ProjectTree['branches'];
  collapsedBranchIds: Set<string>;
  onToggleBranch: (branchId: string) => void;
  onCreateChildBranch: (branchId: string, trigger: HTMLElement) => void;
  onCreateTask: (branchId: string, trigger: HTMLElement) => void;
  onOpenBranch: (branchId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  disabled: boolean;
  focusContextIds?: Set<string> | undefined;
};

export type TaskRowProps = {
  task: Task;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  disabled: boolean;
};

export type BranchDetailSheetProps = {
  tree: ProjectTree;
  branchId: string;
  onClose: () => void;
  onOpenBranch: (branchId: string) => void;
};

export type LoadErrorStateProps = { onRetry: () => void };
export type EmptyProjectStateProps = { onCreateProject: (trigger: HTMLElement) => void };
export type ErrorBannerProps = { error: string; onDismiss: () => void };
export type ProjectTreeReadyProps = Omit<
  ProjectTreeViewProps,
  'initialLoadError' | 'error' | 'onRetry' | 'onDismissError'
> & {
  tree: ProjectTree;
};
export type ProjectStatusSectionsProps = Pick<
  ProjectTreeReadyProps,
  | 'tree'
  | 'busy'
  | 'collapsedBranchIds'
  | 'onToggleBranch'
  | 'onCreateChildBranch'
  | 'onCreateTask'
  | 'onOpenBranch'
  | 'onUpdateTaskStatus'
> & { focusContextIds?: Set<string> | undefined };

export type CreationDialogProps = {
  target: CreationTarget;
  busy: boolean;
  error: string;
  parentBranchName: string | null;
  restoreFocusTarget: () => HTMLElement | null;
  onClose: () => void;
  onDismissError: () => void;
  onSubmit: (values: CreationFormValues) => void;
};

export type UseCreationDialogOptions = {
  target: CreationTarget;
  onSubmit: (values: CreationFormValues) => void | Promise<void>;
};

export type CreationFieldsProps = {
  target: CreationTarget;
  parentBranchName: string | null;
};

export type ButtonVariant = 'default' | 'primary';

export type WorkspaceMutations = ReturnType<typeof useProjectMutations>;
export type WorkspaceState = ReturnType<typeof useWorkspace>;
export type WorkspaceAction = <T>(action: () => Promise<T>) => Promise<T | null>;
export type WorkspaceCreationOptions = {
  mutations: WorkspaceMutations;
  runAction: WorkspaceAction;
  error: string;
  setSelectedProjectId: (projectId: string) => void;
  setError: (error: string) => void;
  setCollapsedBranchIds: import('react').Dispatch<import('react').SetStateAction<Set<string>>>;
};
export type WorkspaceCreateValueOptions = {
  values: CreationFormValues;
  mutations: WorkspaceMutations;
  runAction: WorkspaceAction;
};
