import { useState, type FormEvent } from 'react';
import { useToast } from './toastContext';
import type { Reservation } from '../types';

interface PaymentCheckoutProps {
  reservation: Reservation;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

const CHECKOUT_CARD = {
  number: '4242424242424242',
  expiry: '12/30',
  cvc: '123',
};

const fieldStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1px solid #d8c6e8',
  borderRadius: '8px',
  font: 'inherit',
};

const labelStyle = {
  display: 'block',
  marginBottom: '6px',
  color: '#3b0764',
  fontWeight: 600,
};

export default function PaymentCheckout({
  reservation,
  isSubmitting,
  onClose,
  onSubmit,
}: PaymentCheckoutProps) {
  const toast = useToast();
  const [cardholder, setCardholder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!cardholder.trim()) {
      toast.notify('Ingresa el nombre del titular para continuar.', 'warning');
      return;
    }

    if (
      cardNumber.replace(/\D/g, '') !== CHECKOUT_CARD.number
      || expiry !== CHECKOUT_CARD.expiry
      || cvc !== CHECKOUT_CARD.cvc
    ) {
      toast.notify('Usa exactamente los datos indicados en la pantalla.', 'warning');
      return;
    }

    onSubmit();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        background: 'rgba(32, 13, 47, 0.62)',
      }}
    >
      <section
        className="card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-checkout-title"
        style={{
          width: 'min(100%, 480px)',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
          <div>
            <h3 id="demo-checkout-title" style={{ color: '#3b0764', margin: 0 }}>
              Completa tu pago
            </h3>
            <p style={{ color: '#6b21a8', margin: '6px 0 0' }}>
              Reserva {reservation.id.slice(0, 8)} ·{' '}
              {reservation.totalAmount == null
                ? '—'
                : `$${Number(reservation.totalAmount).toLocaleString('es-CL', {
                  maximumFractionDigits: 2,
                })} USD`}
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            aria-label="Cerrar checkout"
            disabled={isSubmitting}
            onClick={onClose}
            style={{ alignSelf: 'flex-start', padding: '6px 10px' }}
          >
            Cerrar
          </button>
        </div>

        <div
          role="note"
          style={{
            margin: '18px 0',
            padding: '12px',
            borderRadius: '8px',
            background: '#fff7ed',
            color: '#9a3412',
            fontSize: '0.9rem',
          }}
        >
          Utiliza únicamente estos valores y no ingreses los datos de una tarjeta personal.
          <br />
          Datos para continuar: <strong>4242 4242 4242 4242</strong> · <strong>12/30</strong> ·{' '}
          <strong>123</strong>
        </div>

        <form autoComplete="off" onSubmit={handleSubmit} style={{ display: 'grid', gap: '14px' }}>
          <div>
            <label htmlFor="demo-cardholder" style={labelStyle}>
              Titular
            </label>
            <input
              id="demo-cardholder"
              type="text"
              value={cardholder}
              onChange={(event) => setCardholder(event.target.value)}
              autoComplete="off"
              maxLength={80}
              required
              style={fieldStyle}
            />
          </div>

          <div>
            <label htmlFor="demo-card-number" style={labelStyle}>
              Número de tarjeta
            </label>
            <input
              id="demo-card-number"
              type="text"
              inputMode="numeric"
              value={cardNumber.replace(/(\d{4})(?=\d)/g, '$1 ')}
              onChange={(event) => setCardNumber(event.target.value.replace(/\D/g, '').slice(0, 16))}
              autoComplete="off"
              maxLength={19}
              placeholder="4242 4242 4242 4242"
              required
              style={fieldStyle}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label htmlFor="demo-card-expiry" style={labelStyle}>
                Vencimiento
              </label>
              <input
                id="demo-card-expiry"
                type="text"
                inputMode="numeric"
                value={expiry}
                onChange={(event) => {
                  const digits = event.target.value.replace(/\D/g, '').slice(0, 4);
                  setExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
                }}
                autoComplete="off"
                maxLength={5}
                placeholder="12/30"
                required
                style={fieldStyle}
              />
            </div>
            <div>
              <label htmlFor="demo-card-cvc" style={labelStyle}>
                CVC
              </label>
              <input
                id="demo-card-cvc"
                type="password"
                inputMode="numeric"
                value={cvc}
                onChange={(event) => setCvc(event.target.value.replace(/\D/g, '').slice(0, 3))}
                autoComplete="off"
                maxLength={3}
                placeholder="123"
                required
                style={fieldStyle}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            Pagar ahora
          </button>
        </form>
      </section>
    </div>
  );
}
