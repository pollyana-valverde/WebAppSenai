import Link from "next/link";
import { Cabinet } from "./Cabinet";
import { Logo } from "./Logo";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

// Login/cadastro: gaveteiro na placa perfurada à esquerda e o formulário numa folha de chapa à direita
export const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, children, footer }) => (
  <main className="grid min-h-screen w-full lg:grid-cols-[1fr_minmax(440px,540px)]">
    <section className="relative hidden flex-col justify-between p-10 lg:flex">
      <Link href="/" aria-label="Voltar para o início" className="self-start">
        <Logo className="text-3xl" tagline />
      </Link>
      <Cabinet className="mx-auto w-full max-w-xs xl:max-w-sm" />
      <p className="max-w-sm text-gauge">Cada peça com foto, nome e etiquetas, guardada no lugar certo.</p>
    </section>

    <section className="flex flex-col justify-center border-ink bg-chapa px-6 py-12 sm:px-14 lg:border-l-[3px]">
      <div className="mx-auto w-full max-w-sm">
        <Link href="/" aria-label="Voltar para o início" className="mb-12 inline-block lg:hidden">
          <Logo className="text-3xl" tagline />
        </Link>

        <h1 className="font-display text-5xl font-extrabold leading-none tracking-tight">{title}</h1>
        <p className="mt-3 text-gauge">{subtitle}</p>

        <div className="mt-10">{children}</div>

        <div className="mt-10 border-t border-line pt-6 text-gauge">{footer}</div>
      </div>
    </section>
  </main>
);
