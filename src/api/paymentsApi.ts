import axiosInstance from './axiosInstance';

export interface PaymentAccepted {
  paymentId: string;
  reservationId: string;
  amount: number;
  currency: string;
  status: 'PENDING';
  message: string;
}

export const requestSimulatedPayment = async (
  reservationId: string,
  currency = 'USD'
): Promise<PaymentAccepted> => {
  const response = await axiosInstance.post<PaymentAccepted>('/api/v1/payments', {
    reservationId,
    currency,
  });
  return response.data;
};
