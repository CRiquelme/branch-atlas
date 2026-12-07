import { useState, type FormEvent } from 'react';
import { Dialog } from '../../components/ui/dialog.js';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';
import { api } from '../../lib/api.js';
import { ObjectiveFormFields } from './ObjectiveFormFields.js';

export function ObjectiveDialog({
  busy,
  onClose,
  onSubmit,
}: {
  busy: boolean;
  onClose: () => void;
  onSubmit: (input: Parameters<typeof api.createObjective>[1]) => Promise<void>;
}) {
  const [taskCount, setTaskCount] = useState(1);
  const [error, setError] = useState('');
  const handleAddTask = () => setTaskCount((count) => Math.min(count + 1, 20));
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const tasks = Array.from({ length: taskCount }, (_, index) => {
      const value = (name: string) => String(data.get(`task-${index}-${name}`) ?? '').trim();
      return {
        title: value('title'),
        type: value('type') as 'implementation' | 'design' | 'test' | 'docs',
        ...(value('branch') ? { branch: value('branch') } : {}),
        ...(value('validation') ? { validation: value('validation') } : {}),
      };
    }).filter((task) => task.title);
    try {
      await onSubmit({
        title: String(data.get('title') ?? ''),
        description: String(data.get('description') ?? ''),
        doneWhen: String(data.get('doneWhen') ?? ''),
        tasks,
      });
    } catch {
      setError(messages.creationFailed);
    }
  };
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-backdrop" />
        <Dialog.Content className="objective-dialog" aria-describedby="objective-dialog-help">
          <Dialog.Title>{messages.newObjective}</Dialog.Title>
          <p id="objective-dialog-help">{messages.objectiveDialogHelp}</p>
          <form onSubmit={handleSubmit}>
            <ObjectiveFormFields taskCount={taskCount} onAddTask={handleAddTask} />
            {error ? <p role="alert">{error}</p> : null}
            <div className="objective-dialog-actions">
              <Button type="button" onClick={onClose}>
                {messages.cancel}
              </Button>
              <Button type="submit" variant="primary" disabled={busy}>
                {messages.createObjective}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
