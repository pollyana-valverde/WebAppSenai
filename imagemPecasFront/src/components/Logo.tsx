interface LogoProps {
  /** tamanho da marca, em classes do Tailwind (ex.: "text-4xl") */
  className?: string;
  tagline?: boolean;
}

// Marca: uma porca sextavada + o nome "Galeria" em letra condensada de placa
export const Logo: React.FC<LogoProps> = ({ className = "text-3xl", tagline = false }) => (
  <div className={`flex items-center gap-[0.3em] ${className}`}>
    <svg viewBox="0 0 40 40" aria-hidden="true" className="h-[1.05em] w-[1.05em] shrink-0">
      <path d="M20 2.5 35.2 11.25v17.5L20 37.5 4.8 28.75v-17.5Z" fill="var(--color-bin)" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="20" cy="20" r="7" fill="var(--color-chapa)" stroke="var(--color-ink)" strokeWidth="3" />
    </svg>
    <div className="flex flex-col">
      <span className="font-display font-extrabold leading-[0.85] tracking-tight text-ink">Galeria</span>
      {tagline && <span className="mt-1 font-sans text-sm font-semibold leading-tight text-gauge">Registre suas peças!</span>}
    </div>
  </div>
);
