// Tipos del dominio: describen los datos con los que trabaja la interfaz.

/** Identificadores que acepta CoinGecko en el parámetro `ids`. */
export type CoinId = 'bitcoin' | 'ethereum' | 'solana';

/** Datos fijos de cada criptomoneda. */
export interface Moneda {
  id: CoinId;
  nombre: string;
  simbolo: string;
}

/** Cotización validada, lista para mostrar. */
export interface Cotizacion extends Moneda {
  usd: number;
  /** Variación porcentual en 24 horas. Puede faltar si el servicio no la informa. */
  variacion24h: number | null;
  /** Momento de la última actualización informada por el servicio. */
  actualizadoEn: Date | null;
}

/** Tipos de falla que distingue la aplicación. */
export type TipoError = 'red' | 'demora' | 'limite' | 'http' | 'formato' | 'inesperado';

/**
 * Estado de una solicitud. Los cinco casos son mutuamente excluyentes:
 * no puede haber "cargando" y "error" al mismo tiempo.
 */
export type EstadoSolicitud =
  | { estado: 'inicial' }
  | { estado: 'cargando' }
  | { estado: 'resultado'; datos: Cotizacion[]; consultadoEn: Date }
  | { estado: 'vacio' }
  | { estado: 'error'; tipo: TipoError; mensaje: string };

/** Criterios aplicados al listado después de validar el formulario (el tipo sale del esquema de Zod). */
export type { DatosConsulta as Criterios } from './esquemas';
