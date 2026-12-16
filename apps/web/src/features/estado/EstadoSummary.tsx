import type { RoadmapEstado } from '@branchatlas/shared';
import { messages } from '@/i18n/es.js';

export function EstadoSummary({ data }: { data: RoadmapEstado }) {
  return (
    <div className="estado-summary" aria-label={messages.estadoSummaryLabel}>
      <span className="estado-pill">{messages.estadoActivasCount(data.activas.length)}</span>
      <span className="estado-pill">{messages.estadoPendientesCount(data.pendientes.length)}</span>
      <span className="estado-pill">{messages.estadoHechasCount(data.hechas)}</span>
      <span className="estado-pill">
        {messages.estadoBloqueadasCount(data.bloqueadas.length + data.esperandoMerge.length)}
      </span>
    </div>
  );
}
