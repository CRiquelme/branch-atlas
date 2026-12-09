import { Circle, Check, LoaderCircle, TriangleAlert } from 'lucide-react';
import type { DataState } from '../../types/index.js';
import { messages } from '../../i18n/es.js';

export function DataStateIndicator({ state }: { state: DataState }) {
  const Icon = dataStateIcons[state];
  return (
    <span className={`state-indicator data-state data-state-${state}`}>
      <Icon className="state-indicator-icon" aria-hidden="true" />
      <span>{messages.dataStates[state]}</span>
    </span>
  );
}

const dataStateIcons: Record<DataState, typeof Circle> = {
  loading: LoaderCircle,
  empty: Circle,
  error: TriangleAlert,
  ready: Check,
};
