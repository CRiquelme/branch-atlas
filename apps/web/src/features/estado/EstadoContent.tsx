import type { RoadmapEstado } from '@branchatlas/shared';
import { messages } from '@/i18n/es.js';

type TareaEstado = {
  key: string;
  titulo: string;
  estado: string;
};

export function EstadoContent({ data }: { data: RoadmapEstado }) {
  const tareas: TareaEstado[] = [
    ...data.activas.map((item) => ({
      key: `activa-${item.id}`,
      titulo: item.titulo || messages.estadoSinTitulo,
      estado: messages.estadoEstadoActiva,
    })),
    ...data.esperandoMerge.map((item) => ({
      key: `esperando-${item.id}`,
      titulo: item.titulo || messages.estadoSinTitulo,
      estado: messages.estadoEstadoEsperandoMerge,
    })),
    ...data.bloqueadas.map((item) => ({
      key: `bloqueada-${item.id}`,
      titulo: item.titulo || messages.estadoSinTitulo,
      estado: messages.estadoEstadoBloqueada,
    })),
    ...data.pendientes.map((item) => ({
      key: `pendiente-${item.id}`,
      titulo: item.titulo || messages.estadoSinTitulo,
      estado: messages.estadoEstadoPendiente,
    })),
  ];

  return (
    <div className="estado-card" aria-label={messages.estadoListaLabel}>
      <div className="estado-card-header">
        <h3>{messages.estadoListaLabel}</h3>
        <span className="estado-count">{tareas.length}</span>
      </div>
      {tareas.length === 0 ? (
        <p className="estado-empty">{messages.estadoSinTareas}</p>
      ) : (
        <ul className="estado-list">
          {tareas.map((tarea) => (
            <li key={tarea.key} className="estado-item">
              <span className="estado-item-main">{tarea.titulo}</span>
              <span className="estado-item-meta">{tarea.estado}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
