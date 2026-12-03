import { HeartIcon } from "./icons";

interface ImageCardProps {
  nome?: string;
  tamanho?: number;
  dataUpload?: string;
  src?: string;
  extension?: string;
  tags?: string[];
  favorito?: boolean;
  onToggleFavorito?: () => void;
}

// Cada imagem é uma gaveta amarela de organizador: etiqueta com o nome, "janela" com a foto e os dados embaixo
export const ImageCard: React.FC<ImageCardProps> = ({
  nome,
  tamanho = 0,
  dataUpload,
  src,
  extension,
  tags = [],
  favorito = false,
  onToggleFavorito,
}: ImageCardProps) => {
  // CSU06: abre a imagem original em uma nova aba (podendo ser baixada)
  function download() {
    window.open(src, "_blank");
  }

  return (
    <article className="flex flex-col rounded-xl border-[2.5px] border-ink bg-bin p-2.5 pb-4 shadow-[inset_0_-7px_0_var(--color-bin-dark),inset_0_2px_0_rgb(255_255_255/0.45)]">
      {/* porta-etiqueta */}
      <div className="flex items-center gap-1 rounded-[4px] border-2 border-bin-deep bg-white py-1 pl-3 pr-1">
        <h3 className="min-w-0 flex-1 truncate font-display text-lg font-bold leading-tight" title={nome}>
          {nome}
        </h3>
        <button
          type="button"
          onClick={onToggleFavorito}
          aria-label={favorito ? `Remover ${nome} dos favoritos` : `Adicionar ${nome} aos favoritos`}
          aria-pressed={favorito}
          className={`shrink-0 rounded p-1.5 transition hover:bg-ink/5 ${favorito ? "text-alert" : "text-gauge/60 hover:text-alert"}`}
        >
          <HeartIcon className="h-[18px] w-[18px]" filled={favorito} />
        </button>
      </div>

      {/* janela com a foto */}
      <button
        type="button"
        onClick={download}
        title="Abrir em tamanho real"
        aria-label={`Abrir ${nome} em tamanho real`}
        className="mt-2.5 aspect-[4/3] cursor-zoom-in overflow-hidden rounded-md border-2 border-bin-deep bg-chapa"
      >
        <img src={src} alt={nome} loading="lazy" className="h-full w-full object-cover" />
      </button>

      <div className="mt-3 flex flex-wrap gap-1.5 px-0.5" aria-label="Tags">
        {tags.map((tag) => (
          <span key={tag} className="rounded-full bg-ink/10 px-2.5 py-0.5 text-xs font-semibold">
            {tag}
          </span>
        ))}
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 border-t-2 border-bin-dark px-0.5 pt-2.5 text-xs">
        <div>
          <dt className="text-ink/60">Formato</dt>
          <dd className="font-semibold">{extension}</dd>
        </div>
        <div>
          <dt className="text-ink/60">Tamanho</dt>
          <dd className="font-semibold">{formatBytes(tamanho)}</dd>
        </div>
        <div>
          <dt className="text-ink/60">Enviada em</dt>
          <dd className="font-semibold">{formatDate(dataUpload)}</dd>
        </div>
      </dl>
    </article>
  );
};

function formatBytes(bytes: number, decimals = 1) {
  if (!+bytes) return "0 B";

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB", "TB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm)).toLocaleString("pt-BR")} ${sizes[i]}`;
}

// A API devolve a data como "aaaa-mm-dd" (LocalDate); exibimos no formato brasileiro
function formatDate(date?: string) {
  const match = date?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : (date ?? "");
}
