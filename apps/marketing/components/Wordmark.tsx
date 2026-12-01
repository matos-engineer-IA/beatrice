import { brand } from '../lib/brand';

export default function Wordmark() {
  const prefix = brand.brandName.slice(0, -brand.shortName.length);

  return (
    <a className="wordmark" href="#inicio" aria-label={`${brand.brandName} — início`}>
      <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">
        <path fill="currentColor" d="M2 4h36l-5 8H7zm13 12h10v15l-5 5-5-5z"/>
        <path fill="var(--crimson, #913c45)" d="M2 16h8v7H6z"/>
      </svg>
      <span>{prefix}<strong>{brand.shortName}</strong></span>
    </a>
  );
}
