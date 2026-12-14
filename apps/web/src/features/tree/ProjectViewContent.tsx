import type { ProjectViewContentProps } from '../../types/index.js';
import { messages } from '../../i18n/es.js';
import { CanvasBoard } from './CanvasBoard.js';
import { ProjectAlternateViews } from './ProjectAlternateViews.js';
import { ProjectStatusSections } from './ProjectStatusSections.js';
import { useSelectedProjectView } from './useSelectedProjectView.js';
import { useMemo } from 'react';
import {
  filterExplorationBranches,
  getExpandedBranchIds,
  getFocusContextIds,
} from './exploration.js';

export function ProjectViewContent(props: ProjectViewContentProps) {
  const [view] = useSelectedProjectView();
  const branches = useMemo(
    () =>
      filterExplorationBranches(props.tree, {
        query: props.query,
        branchFilter: props.branchFilter,
      }),
    [props.tree, props.query, props.branchFilter],
  );
  const focusContextIds = useMemo(
    () => getFocusContextIds(props.tree, props.focusBranchId),
    [props.tree, props.focusBranchId],
  );
  const collapsedBranchIds = useMemo(
    () =>
      getExpandedBranchIds(
        props.collapsedBranchIds,
        branches,
        focusContextIds,
        Boolean(
          props.query?.trim() ||
          (props.branchFilter && props.branchFilter !== 'all') ||
          props.focusBranchId,
        ),
      ),
    [
      branches,
      focusContextIds,
      props.branchFilter,
      props.collapsedBranchIds,
      props.focusBranchId,
      props.query,
    ],
  );
  const tree = useMemo(() => ({ ...props.tree, branches }), [props.tree, branches]);
  const contentProps = { ...props, tree, focusContextIds, collapsedBranchIds };
  const hasActiveFilter = Boolean(
    props.query?.trim() || (props.branchFilter && props.branchFilter !== 'all'),
  );
  const content =
    hasActiveFilter && tree.branches.length === 0 ? (
      <p className="alternate-empty" role="status">
        {messages.noMatchingBranches}
      </p>
    ) : view === 'canvas' ? (
      <CanvasBoard {...contentProps} />
    ) : view === 'status' ? (
      <ProjectStatusSections {...contentProps} />
    ) : (
      <ProjectAlternateViews {...contentProps} view={view} />
    );

  return (
    <div className={props.compact ? 'exploration-content is-compact' : 'exploration-content'}>
      {content}
    </div>
  );
}
