import { messages } from '../../i18n/es.js';
import type { RoadmapEstadoState } from '../../types/index.js';
import { EstadoContent } from './EstadoContent.js';
import { EstadoSummary } from './EstadoSummary.js';

export function TableroEstado({ state }: { state: RoadmapEstadoState }) {
  return (
    <section className="estado-tablero" aria-label={messages.estadoTableroLabel}>
      <div className="estado-tablero-header">
        <div>
          <p className="eyebrow">{messages.estadoEyebrow}</p>
          <h2 className="estado-tablero-title">{messages.estadoTableroTitle}</h2>
        </div>
        {state.status === 'ready' ? <EstadoSummary data={state.data} /> : null}
      </div>
      {state.status === 'loading' ? (
        <p className="estado-message" role="status">
          {messages.estadoLoading}
        </p>
      ) : null}
      {state.status === 'error' ? (
        <p className="estado-message estado-message-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.status === 'ready' ? <EstadoContent data={state.data} /> : null}
    </section>
  );
}
