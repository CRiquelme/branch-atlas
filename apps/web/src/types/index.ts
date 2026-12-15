import type { BranchKind, Project, ProjectTree, Task, TaskStatus } from '@branchatlas/shared';
import type { useProjectMutations } from '../features/projects/hooks/useProjectMutations.js';
import type { useWorkspace } from '../features/workspace/useWorkspace.js';
import type { SelectedNode } from './tree-view.types.js';

export type {
  ApiError,
  Branch,
  BranchKind,
  CreateBranchInput,
  CreateProjectInput,
  CreateTaskInput,
  Project,
  ProjectTree,
  Task,
  TaskStatus,
} from '@branchatlas/shared';

export type CreationTarget =
  | { kind: 'project' | 'root-branch' }
  | { kind: 'child-branch'; parentBranchId: string }
  | { kind: 'task'; branchId: string };

export type CreationFormValues =
  | { kind: 'project'; name: string; description?: string }
  | {
      kind: 'branch';
      name: string;
      description: string;
      parentBranchId: string | null;
      branchKind?: BranchKind;
    }
  | { kind: 'task'; branchId: string; title: string; description?: string };

export type DataState = 'loading' | 'empty' | 'error' | 'ready';
export type TaskStatusIndicatorProps = { status: TaskStatus; kind: 'icon' | 'labelled' };

export type {
  BranchFilter,
  BranchSectionStatus,
  BranchStatusSignals,
  ExplorationControlState,
  ExplorationOptions,
  ProjectAlternateViewProps,
  ProjectGoalBranchProps,
  ProjectStatusSectionsProps,
  ProjectTreeItemsProps,
  SelectedNode,
  ProjectView,
  ProjectViewContentProps,
} from './tree-view.types.js';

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
  selectedNode: SelectedNode;
  onSelectNode: (node: SelectedNode) => void;
  onToggleBranch: (branchId: string) => void;
  onCreateRootBranch: (trigger: HTMLElement) => void;
  onCreateProject: (trigger: HTMLElement) => void;
  onCreateChildBranch: (branchId: string, trigger: HTMLElement) => void;
  onCreateTask: (branchId: string, trigger: HTMLElement) => void;
  onOpenBranch: (branchId: string) => void;
  onOpenTask: (taskId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onRetry: () => void;
  onDismissError: () => void;
};

export type BranchNodeProps = {
  branch: ProjectTree['branches'][number];
  branches: ProjectTree['branches'];
  collapsedBranchIds: Set<string>;
  selectedNode: SelectedNode;
  onSelectNode: (node: SelectedNode) => void;
  onToggleBranch: (branchId: string) => void;
  onCreateChildBranch: (branchId: string, trigger: HTMLElement) => void;
  onCreateTask: (branchId: string, trigger: HTMLElement) => void;
  onOpenBranch: (branchId: string) => void;
  onOpenTask: (taskId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  disabled: boolean;
  focusContextIds?: Set<string> | undefined;
};

export type BranchRowProps = {
  branch: ProjectTree['branches'][number];
  branches: ProjectTree['branches'];
  childBranches: ProjectTree['branches'];
  isCollapsed: boolean;
  isSelected: boolean;
  toggle: () => void;
  onSelect: () => void;
  createChild: (event: React.MouseEvent<HTMLButtonElement>) => void;
  createTask: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onOpenBranch: () => void;
  disabled: boolean;
};

export type BranchChildrenProps = BranchNodeProps & {
  childBranches: BranchNodeProps['branches'];
  createTask: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

export type TaskRowProps = {
  task: Task;
  selected: boolean;
  onSelect: () => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onOpenTask: (taskId: string) => void;
  disabled: boolean;
};

export type ProjectInspectorProps = {
  tree: ProjectTree;
  selectedNode: SelectedNode;
  onOpenBranch: (branchId: string) => void;
  onOpenTask: (taskId: string) => void;
  onSelectNode: (node: SelectedNode) => void;
};

export type InspectorProps = {
  tree: ProjectTree;
  selection: { kind: 'branch'; id: string } | { kind: 'task'; id: string };
  onClose: () => void;
  onOpenBranch: (branchId: string) => void;
  onOpenTask: (taskId: string) => void;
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
