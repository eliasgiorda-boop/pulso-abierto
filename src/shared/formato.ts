// Formato de números y fechas para Argentina. Funciones puras, sin React.

const usd = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const usdChico = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});

const porcentaje = new Intl.NumberFormat('es-AR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'exceptZero',
});

const fechaHora = new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'medium' });

export function formatearUsd(valor: number): string {
  return valor < 1 ? usdChico.format(valor) : usd.format(valor);
}

export function formatearPorcentaje(valor: number): string {
  return `${porcentaje.format(valor)} %`;
}

export function formatearFechaHora(fecha: Date): string {
  return fechaHora.format(fecha);
}
