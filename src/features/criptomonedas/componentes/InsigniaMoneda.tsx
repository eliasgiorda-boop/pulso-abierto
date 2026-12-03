import type { CoinId } from '../tipos';

const INICIAL: Record<CoinId, string> = { bitcoin: 'B', ethereum: 'E', solana: 'S' };

/** Insignia decorativa de cada moneda (diseño propio, no el logo oficial). El nombre va como texto al lado. */
export function InsigniaMoneda({ id }: { id: CoinId }) {
  return (
    <span className={`insignia insignia-${id}`} aria-hidden="true">
      {INICIAL[id]}
    </span>
  );
}
