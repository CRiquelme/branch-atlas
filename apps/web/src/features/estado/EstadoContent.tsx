import type { RoadmapEstado } from '@branchatlas/shared';
import { messages } from '../../i18n/es.js';

export function EstadoContent({ data }: { data: RoadmapEstado }) {
  return (
    <div className="estado-grid">
      {activasCard(data)}
      {siguienteCard(data)}
      {bloqueadasCard(data)}
      {pendientesCard(data)}
      {mergesCard(data)}
      {integridadCard(data)}
    </div>
  );
}

function activasCard(data: RoadmapEstado) {
  const items = data.activas;
  return card(
    messages.estadoActivas,
    items.length,
    items.length === 0 ? (
      empty(messages.estadoNoActivas)
    ) : (
      <ul className="estado-list">
        {items.map((item) => (
          <li key={item.id} className="estado-item">
            <span className="estado-item-id">{item.id}</span>
            <span className="estado-item-main">{item.titulo || item.rama}</span>
            <span className="estado-item-meta">
              {messages.estadoHiloLabel(item.hilo ?? messages.estadoSinHilo)}
            </span>
          </li>
        ))}
      </ul>
    ),
  );
}

function siguienteCard(data: RoadmapEstado) {
  const item = data.siguiente;
  return card(
    messages.estadoSiguiente,
    item ? 1 : 0,
    item ? (
      <div className="estado-item">
        <span className="estado-item-id">{item.id}</span>
        <span className="estado-item-main">{item.titulo || item.rama}</span>
        <span className="estado-item-meta">
          {item.deps.length > 0
            ? messages.estadoDepsLabel(item.deps.join(', '))
            : messages.estadoSinDeps}
        </span>
      </div>
    ) : (
      empty(messages.estadoNoSiguiente)
    ),
  );
}

function bloqueadasCard(data: RoadmapEstado) {
  const items = [...data.bloqueadas, ...data.esperandoMerge];
  return card(
    messages.estadoBloqueadas,
    items.length,
    items.length === 0 ? (
      empty(messages.estadoNoBloqueadas)
    ) : (
      <ul className="estado-list">
        {items.map((item) => (
          <li key={item.id} className="estado-item">
            <span className="estado-item-id">{item.id}</span>
            <span className="estado-item-main">{item.titulo || item.rama}</span>
            <span className="estado-item-meta estado-item-causa">{item.causa}</span>
          </li>
        ))}
      </ul>
    ),
  );
}

function pendientesCard(data: RoadmapEstado) {
  const items = data.pendientes;
  return card(
    messages.estadoPendientes,
    items.length,
    items.length === 0 ? (
      empty(messages.estadoNoPendientes)
    ) : (
      <ul className="estado-list">
        {items.map((item) => (
          <li key={item.id} className="estado-item">
            <span className="estado-item-id">{item.id}</span>
            <span className="estado-item-main">{item.titulo || item.rama}</span>
            <span className="estado-item-meta">
              {item.deps.length > 0
                ? messages.estadoDepsLabel(item.deps.join(', '))
                : messages.estadoSinDeps}
            </span>
          </li>
        ))}
      </ul>
    ),
  );
}

function mergesCard(data: RoadmapEstado) {
  const items = data.merges;
  return card(
    messages.estadoMerges,
    items.length,
    items.length === 0 ? (
      empty(messages.estadoNoMerges)
    ) : (
      <ul className="estado-list">
        {items.map((merge) => (
          <li key={merge.sha} className="estado-item">
            <span className="estado-item-id">{merge.sha.slice(0, 7)}</span>
            <span className="estado-item-main">{merge.subject}</span>
          </li>
        ))}
      </ul>
    ),
  );
}

function integridadCard(data: RoadmapEstado) {
  return card(
    messages.estadoIntegridad,
    data.integridad.errors.length,
    data.integridad.ok ? (
      <p className="estado-ok">{messages.estadoIntegridadOk}</p>
    ) : (
      <ul className="estado-list">
        {data.integridad.errors.map((error) => (
          <li key={error} className="estado-item estado-item-error">
            <span className="estado-item-main">{error}</span>
          </li>
        ))}
      </ul>
    ),
  );
}

function card(title: string, count: number, children: React.ReactNode) {
  return (
    <article className="estado-card" key={title}>
      <div className="estado-card-header">
        <h3>{title}</h3>
        <span className="estado-count">{count}</span>
      </div>
      {children}
    </article>
  );
}

function empty(text: string) {
  return <p className="estado-empty">{text}</p>;
}
