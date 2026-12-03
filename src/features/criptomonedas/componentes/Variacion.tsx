import { formatearPorcentaje } from '../../../shared/formato';

/** Variación en 24 h. La dirección se comunica con flecha y texto, no solo con color. */
export function Variacion({ valor }: { valor: number | null }) {
  if (valor === null) {
    return <span className="variacion variacion-neutra">Variación 24 h no informada</span>;
  }
  const direccion = valor > 0 ? 'sube' : valor < 0 ? 'baja' : 'neutra';
  const flecha = valor > 0 ? '▲' : valor < 0 ? '▼' : '■';
  const texto = valor > 0 ? 'Subió' : valor < 0 ? 'Bajó' : 'Sin cambios';
  return (
    <span className={`variacion variacion-${direccion}`}>
      <span aria-hidden="true">{flecha} </span>
      <span className="visualmente-oculto">{texto} </span>
      <data value={valor.toFixed(4)}>{formatearPorcentaje(valor)}</data>
      <span className="variacion-periodo"> en 24 h</span>
    </span>
  );
}
