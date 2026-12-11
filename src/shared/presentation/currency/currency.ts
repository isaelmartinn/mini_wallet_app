import type { Money } from '@shared/domain/value-objects';

export const formatCurrency = (pesos: number): string => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(pesos);
};

export const formatMoney = (money: Money): string =>
  formatCurrency(money.toPesos());
