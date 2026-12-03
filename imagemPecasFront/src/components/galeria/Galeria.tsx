"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useFavorites } from "@/hooks/useFavorites";
import { notifyAuthChange, useUserSession } from "@/hooks/useUserSession";
import { SessionExpiredError } from "@/resources/api";
import { Image } from "@/resources/image/image.resource";
import { useImageService } from "@/resources/image/image.service";
import { useAuth } from "@/resources/user/authentication.service";
import { HeartIcon, PlusIcon, SearchIcon } from "../icons";
import { ImageCard } from "../ImageCard";
import { NovaImagemModal } from "../NovaImagemModal";
import { useNotification } from "../notification";
import { RenderIf, Template } from "../Template";

const FORMATOS = [
  { value: "", label: "Todos" },
  { value: "PNG", label: "PNG" },
  { value: "JPEG", label: "JPEG" },
  { value: "GIF", label: "GIF" },
];

interface GaleriaProps {
  formularioAberto?: boolean;
}

export const Galeria: React.FC<GaleriaProps> = ({ formularioAberto = false }) => {
  const useService = useImageService();
  const auth = useAuth();
  const notification = useNotification();
  const router = useRouter();
  const { session } = useUserSession();
  const { isFavorite, toggle } = useFavorites(session?.email);

  const [images, setImages] = useState<Image[]>([]);
  const [query, setQuery] = useState<string>("");
  const [extension, setExtension] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [searched, setSearched] = useState<boolean>(false);
  const [somenteFavoritos, setSomenteFavoritos] = useState<boolean>(false);
  const [modalAberto, setModalAberto] = useState<boolean>(formularioAberto);

  // CSU05 - Pesquisar Imagens
  const searchImages = useCallback(
    async (q: string, ext: string, avisarSemResultado = true) => {
      setLoading(true);
      try {
        const result = await useService.buscar(q, ext);
        setImages(result);
        if (!result.length && avisarSemResultado) {
          notification.notify("Nenhuma peça encontrada com esses filtros.", "warning");
        }
      } catch (error) {
        if (error instanceof SessionExpiredError) {
          auth.invalidateSession();
          notifyAuthChange();
          notification.notify(error.message, "warning");
          router.push("/login");
          return;
        }
        notification.notify((error as Error).message || "Erro ao pesquisar imagens.", "error");
      } finally {
        setSearched(true);
        setLoading(false);
      }
    },
    // os serviços são recriados a cada render, mas não guardam estado
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router]
  );

  // A1: sem filtros, a galeria já abre com todas as imagens cadastradas
  useEffect(() => {
    const timer = setTimeout(() => searchImages("", "", false), 0);
    return () => clearTimeout(timer);
  }, [searchImages]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    searchImages(query, extension);
  }

  // o formato filtra na hora, mantendo o texto já digitado na busca
  function trocarFormato(ext: string) {
    setExtension(ext);
    searchImages(query, ext);
  }

  function fecharModal() {
    setModalAberto(false);
    if (formularioAberto) {
      window.history.replaceState(null, "", "/galeria");
    }
  }

  function aposSalvar() {
    fecharModal();
    searchImages(query, extension, false);
  }

  const visiveis = somenteFavoritos ? images.filter((image) => isFavorite(image.url)) : images;
  const totalFavoritos = images.filter((image) => isFavorite(image.url)).length;

  return (
    <Template loading={loading}>
      <section className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-5xl font-extrabold leading-none tracking-tight sm:text-6xl">Todas as suas peças</h1>
          <p className="mt-3 text-gauge" aria-live="polite">
            {images.length === 1 ? "1 peça" : `${images.length} peças`} no acervo
            {totalFavoritos > 0 && `, ${totalFavoritos === 1 ? "1 favorita" : `${totalFavoritos} favoritas`}`}.
          </p>
        </div>

        <button type="button" onClick={() => setModalAberto(true)} className="btn-primary shrink-0 self-start px-6 py-3.5 text-xl sm:self-auto">
          <PlusIcon className="h-5 w-5" /> Nova peça
        </button>
      </section>

      {/* barra de busca e filtros */}
      <section className="panel mt-8 flex flex-col gap-4 p-3 lg:flex-row lg:items-center">
        <form onSubmit={handleSubmit} role="search" className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gauge" />
            <input
              type="search"
              value={query}
              placeholder="Busque por nome ou tag"
              aria-label="Buscar por nome ou tag"
              onChange={(event) => setQuery(event.target.value)}
              className="field pl-10"
            />
          </div>
          <button type="submit" className="btn-secondary shrink-0 px-4" disabled={loading}>
            Buscar
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Formato" className="flex rounded-md border-[1.5px] border-line bg-white p-1">
            {FORMATOS.map((formato) => (
              <button
                key={formato.value}
                type="button"
                aria-pressed={extension === formato.value}
                onClick={() => trocarFormato(formato.value)}
                disabled={loading}
                className={`rounded px-3 py-1.5 text-sm font-semibold transition ${
                  extension === formato.value ? "bg-ink text-chapa" : "text-gauge hover:bg-ink/5 hover:text-ink"
                }`}
              >
                {formato.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSomenteFavoritos(!somenteFavoritos)}
            aria-pressed={somenteFavoritos}
            className={`inline-flex items-center gap-2 rounded-md border-[1.5px] px-3 py-2 text-sm font-semibold transition ${
              somenteFavoritos ? "border-alert bg-alert/10 text-alert" : "border-line bg-white text-gauge hover:text-ink"
            }`}
          >
            <HeartIcon className="h-4 w-4" filled={somenteFavoritos} /> Só favoritas
          </button>
        </div>
      </section>

      <section aria-label="Peças" className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
        {visiveis.map((image) => (
          <ImageCard
            key={image.url}
            nome={image.name}
            src={image.url}
            tamanho={image.size}
            extension={image.extension}
            dataUpload={image.uploadDate}
            tags={image.tags}
            favorito={isFavorite(image.url)}
            onToggleFavorito={() => toggle(image.url)}
          />
        ))}
      </section>

      <RenderIf condition={searched && !loading && visiveis.length === 0}>
        <div className="mx-auto mt-4 flex max-w-lg flex-col items-center rounded-xl border-[2.5px] border-dashed border-gauge/50 bg-chapa/80 px-6 py-14 text-center">
          <p className="font-display text-3xl font-bold">
            {somenteFavoritos ? "Nenhuma favorita por aqui" : images.length || query || extension ? "Nenhuma peça encontrada" : "Seu acervo está vazio"}
          </p>
          <p className="mt-2 max-w-sm text-gauge">
            {somenteFavoritos
              ? "Toque no coração de uma peça para guardá-la nas favoritas."
              : query || extension
                ? "Tente outro nome, outra tag ou outro formato."
                : "Cadastre a primeira peça com foto, nome e tags."}
          </p>
          <RenderIf condition={!somenteFavoritos}>
            <button type="button" onClick={() => setModalAberto(true)} className="btn-primary mt-6">
              <PlusIcon className="h-5 w-5" /> Nova peça
            </button>
          </RenderIf>
        </div>
      </RenderIf>

      <RenderIf condition={modalAberto}>
        <NovaImagemModal onClose={fecharModal} onSaved={aposSalvar} />
      </RenderIf>
    </Template>
  );
};
