import { messages } from '../../i18n/es.js';
import type { ProjectTreeItemsProps } from '../../types/index.js';
import { ProjectViewContent } from './ProjectViewContent.js';
import {
  ScrollArea,
  ScrollAreaViewport,
  ScrollBar,
  ScrollThumb,
} from '../../components/ui/scroll-area.js';

export function ProjectTreeItems(props: ProjectTreeItemsProps) {
  return (
    <ScrollArea className="branch-scroll-area">
      <ScrollAreaViewport className="branch-scroll-viewport" aria-label={messages.projectTree}>
        <ProjectViewContent {...props} />
      </ScrollAreaViewport>
      <ScrollBar orientation="vertical" className="branch-scrollbar">
        <ScrollThumb className="branch-scroll-thumb" />
      </ScrollBar>
    </ScrollArea>
  );
}
