import React, { useEffect, useState } from 'react';
import { getAdminDashboard } from '../api/adminDashboardApi';
import type { AdminDashboard, DashboardActivity } from '../api/adminDashboardApi';

const REFRESH_INTERVAL_MS = 5000;

function activityMessage(activity: DashboardActivity): string {
  const reservation = activity.reservationId
    ? ` #${activity.reservationId.slice(0, 8)}`
    : '';
  const statusMessages: Record<string, string> = {
    CANCELADA: activity.state === 'PENDING' ? 'Se solicitó cancelar la reserva' : 'Se canceló la reserva',
    CHECKED_IN: activity.state === 'PENDING' ? 'Se solicitó el check-in' : 'Se registró el check-in',
    CHECKED_OUT: activity.state === 'PENDING' ? 'Se solicitó el check-out' : 'Se registró el check-out',
    CONFIRMADA: activity.state === 'PENDING' ? 'Se solicitó confirmar la reserva' : 'Se confirmó la reserva',
    PENDIENTE: 'Se creó una nueva reserva',
  };

  if (activity.type === 'reservation.requested') {
    return `Solicitud de reserva recibida${reservation}`;
  }
  if (activity.type === 'reservation.created') {
    return `Se creó una nueva reserva${reservation}`;
  }
  if (activity.type === 'reservation.status-changed' || activity.type === 'reservation.status-applied') {
    return `${statusMessages[activity.status ?? ''] ?? 'Se actualizó una reserva'}${reservation}`;
  }
  if (activity.type === 'payment.confirmed') {
    return `Se confirmó el pago${activity.paymentId ? ` #${activity.paymentId.slice(0, 8)}` : ''}`;
  }
  return 'Actividad del hotel';
}

function formatTime(value: string): string {
  return new Intl.DateTimeFormat('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(value));
}

function MetricCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="card" style={{ borderLeft: '4px solid #8b5cf6' }}>
      <h3 style={{ color: '#6b21a8', margin: '0 0 10px 0', fontSize: '0.9rem', textTransform: 'uppercase' }}>
        {label}
      </h3>
      <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b0764', margin: 0 }}>{value}</p>
    </div>
  );
}

export const AdminDashboardView: React.FC = () => {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let timeoutId: number | undefined;

    const refresh = async () => {
      try {
        const result = await getAdminDashboard();
        if (active) {
          setDashboard(result);
          setError(null);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError instanceof Error
            ? requestError.message
            : 'No se pudo actualizar el panel administrativo.');
        }
      } finally {
        if (active) {
          timeoutId = window.setTimeout(() => void refresh(), REFRESH_INTERVAL_MS);
        }
      }
    };

    void refresh();
    return () => {
      active = false;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  const heading = (
    <div style={{ marginBottom: 24 }}>
      <h2 style={{ color: '#3b0764', margin: 0 }}>Panel administrativo</h2>
      <p style={{ color: '#6b21a8', marginTop: 5 }}>
        Métricas de hoy y actividad confirmada; actualización cada 5 segundos.
      </p>
    </div>
  );

  if (!dashboard) {
    return (
      <section>
        {heading}
        <p role={error ? 'alert' : 'status'}>
          {error ? `No se pudo cargar el panel: ${error}` : 'Cargando métricas administrativas...'}
        </p>
      </section>
    );
  }

  const metrics = [
    { label: 'Reservas creadas hoy', value: dashboard.metrics.reservationsCreated },
    { label: 'Cancelaciones hoy', value: dashboard.metrics.cancellations },
    { label: 'Check-in hoy', value: dashboard.metrics.checkIns },
    { label: 'Check-out hoy', value: dashboard.metrics.checkOuts },
    { label: 'Pagos confirmados hoy', value: dashboard.metrics.paymentsConfirmed },
    { label: 'Ocupación', value: `${dashboard.occupancy.occupancyRate}%` },
  ];

  return (
    <section>
      {heading}
      {error && <p role="alert">No se pudo actualizar el panel: {error}</p>}

      <div
        className="report-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 20,
          marginBottom: 30,
        }}
      >
        {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ color: '#3b0764', marginTop: 0 }}>Disponibilidad de habitaciones</h3>
        <p style={{ marginBottom: 8 }}>
          {dashboard.occupancy.occupiedRooms} ocupadas de {dashboard.occupancy.totalRooms}
          {' · '}
          {dashboard.occupancy.availableRooms} disponibles
        </p>
        <div
          role="progressbar"
          aria-label="Ocupación"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={dashboard.occupancy.occupancyRate}
          style={{ width: '100%', backgroundColor: '#f3e8ff', height: 10, borderRadius: 5, overflow: 'hidden' }}
        >
          <div
            style={{
              width: `${Math.min(dashboard.occupancy.occupancyRate, 100)}%`,
              backgroundColor: '#3b0764',
              height: '100%',
            }}
          />
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <h3 style={{ color: '#3b0764', marginTop: 0 }}>Actividad reciente</h3>
          <small>Actualizado: {formatTime(dashboard.asOf)}</small>
        </div>
        {dashboard.activities.length === 0 ? (
          <p>No hay actividad reciente para mostrar.</p>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {dashboard.activities.map((activity) => (
              <li
                key={activity.activityId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16,
                  padding: '12px 0',
                  borderTop: '1px solid #f3e8ff',
                }}
              >
                <span>
                  {activityMessage(activity)}
                  {activity.state === 'PENDING' && <small> · Pendiente de confirmación</small>}
                </span>
                <time dateTime={activity.occurredAt} style={{ color: '#6b21a8', whiteSpace: 'nowrap' }}>
                  {formatTime(activity.occurredAt)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
