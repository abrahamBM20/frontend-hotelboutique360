import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useEffect,
  type PropsWithChildren,
} from 'react';
import {
  CheckCircle2,
  CircleAlert,
  Info,
  LoaderCircle,
  TriangleAlert,
  X,
  type LucideIcon,
} from 'lucide-react';
import { ToastContext, type ToastKind, type ToastMessage } from './toastContext';

const toastIcons: Record<ToastKind, LucideIcon> = {
  success: CheckCircle2,
  error: CircleAlert,
  info: Info,
  warning: TriangleAlert,
  loading: LoaderCircle,
};

const toastTitles: Record<ToastKind, string> = {
  success: 'Listo',
  error: 'Ocurrió un problema',
  info: 'Información',
  warning: 'Atención',
  loading: 'Procesando',
};

const defaultDuration = (kind: ToastKind) => {
  if (kind === 'loading') return 0;
  if (kind === 'error') return 7000;
  return 5000;
};

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: ToastMessage;
  onDismiss: (id: number) => void;
}) {
  const Icon = toastIcons[toast.kind];

  useEffect(() => {
    if (toast.duration <= 0) return undefined;

    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [onDismiss, toast.duration, toast.id]);

  return (
    <div
      className={`toast-card toast-card-${toast.kind}`}
      role={toast.kind === 'error' ? 'alert' : 'status'}
    >
      <Icon
        className={toast.kind === 'loading' ? 'toast-icon toast-icon-loading' : 'toast-icon'}
        size={21}
        aria-hidden="true"
      />
      <div className="toast-copy">
        <strong>{toastTitles[toast.kind]}</strong>
        <span>{toast.message}</span>
      </div>
      <button
        className="toast-dismiss"
        type="button"
        aria-label="Cerrar notificación"
        onClick={() => onDismiss(toast.id)}
      >
        <X size={17} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: PropsWithChildren) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback((message: string, kind: ToastKind = 'info', duration?: number) => {
    const id = ++nextId.current;
    setToasts((current) => [
      ...current.slice(-3),
      { id, message, kind, duration: duration ?? defaultDuration(kind) },
    ]);
    return id;
  }, []);

  const update = useCallback((
    id: number,
    message: string,
    kind: ToastKind,
    duration?: number,
  ) => {
    setToasts((current) => current.map((toast) => (
      toast.id === id
        ? { ...toast, message, kind, duration: duration ?? defaultDuration(kind) }
        : toast
    )));
  }, []);

  const value = useMemo(() => ({ notify, update, dismiss }), [dismiss, notify, update]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-viewport" aria-label="Notificaciones" aria-live="polite">
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

