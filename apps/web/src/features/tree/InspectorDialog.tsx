import { Dialog } from '../../components/ui/dialog.js';
import { messages } from '../../i18n/es.js';
import { InspectorHeading } from './InspectorHeading.js';
import { InspectorTabList } from './InspectorTabList.js';

export function InspectorDialog({
  title,
  kind,
  tabs,
  active,
  setActive,
  onClose,
  children,
}: {
  title: string;
  kind: string;
  tabs: string[];
  active: string;
  setActive: (tab: string) => void;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-backdrop sheet-backdrop" />
        <Dialog.Content className="branch-sheet detail-inspector" aria-describedby="inspector-help">
          <InspectorHeading title={title} kind={kind} />
          <p id="inspector-help" className="sheet-help">
            {messages.inspectorHelp}
          </p>
          <InspectorTabList
            labels={tabs}
            active={active}
            setActive={setActive}
            label={kind === messages.task ? messages.taskTabs : messages.branchTabs}
          />
          <div role="tabpanel" className="inspector-panel">
            {children}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
