import { CirclePlus } from 'lucide-react';
import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';

export function ObjectivePanelHeader({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="objective-panel-heading">
      <div>
        <h2 id="objectives-heading">{messages.objectives}</h2>
        <p>{messages.objectivesHelp}</p>
      </div>
      <Button variant="primary" onClick={onCreate}>
        <CirclePlus size={16} />
        {messages.newObjective}
      </Button>
    </div>
  );
}
