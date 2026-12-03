"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/resources/user/authentication.service";
import { notifyAuthChange, useUserSession } from "@/hooks/useUserSession";
import { LogoutIcon } from "./icons";
import { Logo } from "./Logo";

interface TemplateProps {
  children: React.ReactNode;
  loading?: boolean;
}

export const Template: React.FC<TemplateProps> = ({ children, loading = false }) => {
  return (
    <>
      <Header />
      <RenderIf condition={loading}>
        <Loading />
      </RenderIf>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-20 sm:px-8">{children}</main>
    </>
  );
};

interface RenderIfProps {
  condition?: boolean;
  children: React.ReactNode;
}

export const RenderIf: React.FC<RenderIfProps> = ({ condition = true, children }) => {
  if (condition) {
    return <>{children}</>;
  }
  return false;
};

// Barra amarela correndo logo abaixo do cabeçalho enquanto a galeria carrega
const Loading: React.FC = () => (
  <div role="status" className="sticky top-[68px] z-20 h-1 w-full overflow-hidden bg-bin/30">
    <span className="sr-only">Carregando...</span>
    <div className="h-full w-2/5 animate-loading bg-bin-dark" />
  </div>
);

function initials(name?: string) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

const Header: React.FC = () => {
  const auth = useAuth();
  const router = useRouter();
  const { session } = useUserSession();

  // CSU03 - Encerrar Sessão
  function logout() {
    auth.invalidateSession();
    notifyAuthChange();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-30 h-[68px] border-b-[3px] border-ink bg-chapa">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
        <Link href="/galeria" aria-label="Galeria">
          <Logo className="text-[1.75rem]" />
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5">
          <span className="flex items-center gap-2.5 text-sm font-semibold">
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-bin">
              {initials(session?.name)}
            </span>
            <span className="hidden max-w-48 truncate sm:inline">{session?.name}</span>
          </span>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-gauge transition hover:bg-ink/5 hover:text-ink"
          >
            <LogoutIcon className="h-4 w-4" /> Sair
          </button>
        </nav>
      </div>
    </header>
  );
};
