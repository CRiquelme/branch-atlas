import type { ExplorationOptions } from '../../types/index.js';
import type { ProjectTree } from '../../types/index.js';

export function filterExplorationBranches(tree: ProjectTree, options: ExplorationOptions) {
  const matches = new Set(
    tree.branches
      .filter((branch) => {
        const text =
          `${branch.name} ${branch.description} ${branch.tasks.map((task) => task.title).join(' ')}`.toLocaleLowerCase();
        const typeMatches =
          options.branchFilter === 'root'
            ? !branch.parentId
            : options.branchFilter === 'child'
              ? Boolean(branch.parentId)
              : true;
        return (
          typeMatches && (!options.query || text.includes(options.query.toLocaleLowerCase().trim()))
        );
      })
      .map((branch) => branch.id),
  );
  const visible = new Set(matches);
  for (const branch of tree.branches)
    if (visible.has(branch.id)) {
      let parent = branch.parentId;
      while (parent) {
        visible.add(parent);
        parent = tree.branches.find((candidate) => candidate.id === parent)?.parentId ?? null;
      }
    }
  return tree.branches.filter((branch) => visible.has(branch.id));
}

export function getFocusContextIds(tree: ProjectTree, focusBranchId?: string) {
  if (!focusBranchId) return undefined;
  const context = getBranchDescendants(tree, focusBranchId);
  addBranchAncestors(tree, context, focusBranchId);
  return context;
}

export function getExpandedBranchIds(
  collapsedBranchIds: Set<string>,
  branches: ProjectTree['branches'],
  focusContextIds: Set<string> | undefined,
  active: boolean,
) {
  if (!active) return collapsedBranchIds;
  const expandedIds = focusContextIds ?? new Set(branches.map((branch) => branch.id));
  return new Set([...collapsedBranchIds].filter((id) => !expandedIds.has(id)));
}

function getBranchDescendants(tree: ProjectTree, branchId: string) {
  const context = new Set([branchId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const branch of tree.branches)
      if (branch.parentId && context.has(branch.parentId) && !context.has(branch.id)) {
        context.add(branch.id);
        changed = true;
      }
  }
  return context;
}

function addBranchAncestors(tree: ProjectTree, context: Set<string>, branchId: string) {
  let parent = tree.branches.find((branch) => branch.id === branchId)?.parentId;
  while (parent) {
    context.add(parent);
    parent = tree.branches.find((branch) => branch.id === parent)?.parentId ?? null;
  }
  return context;
}
