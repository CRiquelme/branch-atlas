import { useRef, useState } from 'react';
import type { Project, SelectedNode } from '../../types/index.js';
import { messages } from '../../i18n/es.js';
import { useSelectProject } from '../projects/hooks/useSelectProject.js';

export function useWorkspaceSelection(projects: Project[], onError: (message: string) => void) {
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedNode, setSelectedNode] = useState<SelectedNode>(null);
  const [busy, setBusy] = useState(false);
  const [collapsedBranchIds, setCollapsedBranchIds] = useState<Set<string>>(new Set());
  const sequence = useRef(0);
  const selectProjectQuery = useSelectProject();
  const projectId = projects.some((project) => project.id === selectedProjectId)
    ? selectedProjectId
    : (projects[0]?.id ?? '');

  return {
    projectId,
    selectedNode,
    setSelectedNode,
    busy,
    collapsedBranchIds,
    setSelectedProjectId,
    setCollapsedBranchIds,
    toggleBranch: (branchId: string) => {
      setCollapsedBranchIds((current) => {
        const next = new Set(current);
        if (next.has(branchId)) next.delete(branchId);
        else next.add(branchId);
        return next;
      });
    },
    selectProject: (id: string) => {
      const currentSequence = ++sequence.current;
      setBusy(true);
      onError('');
      void selectProjectQuery(id)
        .then(() => {
          if (sequence.current === currentSequence) {
            setSelectedProjectId(id);
            setSelectedNode(null);
          }
        })
        .catch((cause: unknown) => {
          if (sequence.current === currentSequence) {
            onError(cause instanceof Error ? cause.message : messages.loadErrorHeading);
          }
        })
        .finally(() => {
          if (sequence.current === currentSequence) setBusy(false);
        });
    },
  };
}
