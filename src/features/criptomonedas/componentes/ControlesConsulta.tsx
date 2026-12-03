import { useId, useRef, useState, type FormEvent } from 'react';
import {
  esquemaConsulta,
  ETIQUETAS_MOSTRAR,
  MIN_CARACTERES_BUSQUEDA,
  type DatosConsulta,
} from '../esquemas';

type ErroresConsulta = Partial<Record<keyof DatosConsulta, string>>;

type ControlesConsultaProps = {
  valoresIniciales: DatosConsulta;
  cargando: boolean;
  onConsultar: (datos: DatosConsulta) => void;
};

/** Formulario controlado: cada campo toma su valor del estado y lo actualiza con su evento. */
export function ControlesConsulta({
  valoresIniciales,
  cargando,
  onConsultar,
}: ControlesConsultaProps) {
  // Los valores mientras se escribe solo los usa este componente: el estado queda acá.
  const [busqueda, setBusqueda] = useState(valoresIniciales.busqueda);
  const [mostrar, setMostrar] = useState<string>(valoresIniciales.mostrar);
  const [errores, setErrores] = useState<ErroresConsulta>({});
  const campoBusqueda = useRef<HTMLInputElement>(null);
  const campoMostrar = useRef<HTMLSelectElement>(null);
  const id = useId();

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = esquemaConsulta.safeParse({ busqueda, mostrar });

    if (!resultado.success) {
      const nuevos: ErroresConsulta = {};
      for (const problema of resultado.error.issues) {
        const campo = problema.path[0];
        if ((campo === 'busqueda' || campo === 'mostrar') && !nuevos[campo]) {
          nuevos[campo] = problema.message;
        }
      }
      setErrores(nuevos);
      // El foco va al primer campo con error. La operación no se ejecuta.
      (nuevos.busqueda ? campoBusqueda : campoMostrar).current?.focus();
      return;
    }

    setErrores({});
    setBusqueda(resultado.data.busqueda); // muestra el texto ya sin espacios sobrantes
    onConsultar(resultado.data);
  }

  const idBusqueda = `${id}-busqueda`;
  const idMostrar = `${id}-mostrar`;

  return (
    <form className="controles" onSubmit={enviar} noValidate>
      <div className="campo">
        <label htmlFor={idBusqueda}>Buscar por nombre o símbolo</label>
        <input
          ref={campoBusqueda}
          id={idBusqueda}
          name="busqueda"
          type="search"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value);
            if (errores.busqueda) setErrores((previos) => ({ ...previos, busqueda: undefined }));
          }}
          aria-invalid={errores.busqueda ? true : undefined}
          aria-describedby={`${idBusqueda}-ayuda${errores.busqueda ? ` ${idBusqueda}-error` : ''}`}
          autoComplete="off"
          maxLength={40}
        />
        <p id={`${idBusqueda}-ayuda`} className="ayuda">
          Opcional. Al menos {MIN_CARACTERES_BUSQUEDA} letras, por ejemplo “sol” o “BTC”.
        </p>
        {errores.busqueda && (
          <p id={`${idBusqueda}-error`} className="error-campo">
            <span aria-hidden="true">⚠ </span>
            <strong>Error:</strong> {errores.busqueda}
          </p>
        )}
      </div>

      <div className="campo">
        <label htmlFor={idMostrar}>Mostrar</label>
        <select
          ref={campoMostrar}
          id={idMostrar}
          name="mostrar"
          value={mostrar}
          onChange={(e) => {
            setMostrar(e.target.value);
            if (errores.mostrar) setErrores((previos) => ({ ...previos, mostrar: undefined }));
          }}
          aria-invalid={errores.mostrar ? true : undefined}
          aria-describedby={errores.mostrar ? `${idMostrar}-error` : undefined}
        >
          {Object.entries(ETIQUETAS_MOSTRAR).map(([valor, etiqueta]) => (
            <option key={valor} value={valor}>
              {etiqueta}
            </option>
          ))}
        </select>
        {errores.mostrar && (
          <p id={`${idMostrar}-error`} className="error-campo">
            <span aria-hidden="true">⚠ </span>
            <strong>Error:</strong> {errores.mostrar}
          </p>
        )}
      </div>

      <button type="submit" className="boton boton-primario" disabled={cargando}>
        {cargando ? 'Consultando…' : 'Consultar precios'}
      </button>
    </form>
  );
}
