import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { messages } from '../../i18n/es.js';
import { api } from '../../lib/api.js';
import { ObjectiveDialog } from './ObjectiveDialog.js';
import { ObjectiveList } from './ObjectiveList.js';
import { ObjectivePanelHeader } from './ObjectivePanelHeader.js';

export function ObjectivePanel({ projectId }: { projectId: string }) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const query = useQuery({
    queryKey: ['objectives', projectId],
    queryFn: () => api.listObjectives(projectId),
    enabled: Boolean(projectId),
  });
  const save = useMutation({
    mutationFn: (input: Parameters<typeof api.createObjective>[1]) =>
      api.createObjective(projectId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['objectives', projectId] }),
  });
  const toggle = useMutation({
    mutationFn: ({
      objectiveId,
      taskId,
      completed,
    }: {
      objectiveId: string;
      taskId: string;
      completed: boolean;
    }) => api.updateObjectiveTask(objectiveId, taskId, completed),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['objectives', projectId] }),
  });
  const handleSubmit = async (input: Parameters<typeof api.createObjective>[1]) => {
    await save.mutateAsync(input);
    setDialogOpen(false);
  };
  const handleToggle = (objectiveId: string, taskId: string, completed: boolean) =>
    toggle.mutate({ objectiveId, taskId, completed });
  return (
    <section className="objective-panel" aria-labelledby="objectives-heading">
      <ObjectivePanelHeader onCreate={() => setDialogOpen(true)} />
      {query.isPending ? (
        <p>{messages.loadingObjectives}</p>
      ) : query.isError ? (
        <p role="alert">{messages.objectivesLoadError}</p>
      ) : query.data ? (
        <ObjectiveList objectives={query.data} busy={toggle.isPending} onToggle={handleToggle} />
      ) : (
        <p className="objective-empty">{messages.objectivesEmpty}</p>
      )}
      {dialogOpen ? (
        <ObjectiveDialog
          busy={save.isPending}
          onClose={() => setDialogOpen(false)}
          onSubmit={handleSubmit}
        />
      ) : null}
    </section>
  );
}
