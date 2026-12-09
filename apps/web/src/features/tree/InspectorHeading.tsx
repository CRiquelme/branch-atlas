import { X } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { Dialog } from '../../components/ui/dialog.js';
import { messages } from '../../i18n/es.js';

export function InspectorHeading({ title, kind }: { title: string; kind: string }) {
  return (
    <header className="modal-heading">
      <div>
        <div className="eyebrow">{kind}</div>
        <Dialog.Title asChild>
          <h2>{title}</h2>
        </Dialog.Title>
      </div>
      <Dialog.Close asChild>
        <Button type="button" className="icon-button" aria-label={messages.closeDialog}>
          <X size={16} aria-hidden="true" />
        </Button>
      </Dialog.Close>
    </header>
  );
}
