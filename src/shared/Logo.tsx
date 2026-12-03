/** Logo de Pulso Abierto: una línea de pulso dentro de un recuadro. Es decorativo: el nombre va como texto. */
export function Logo({ tamano = 32 }: { tamano?: number }) {
  return (
    <svg
      className="logo"
      width={tamano}
      height={tamano}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="30" height="30" rx="7" stroke="currentColor" strokeWidth="2" />
      <path
        d="M5 17h5l2.5-6 4 12 3-9 2 3H27"
        stroke="var(--acento)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
