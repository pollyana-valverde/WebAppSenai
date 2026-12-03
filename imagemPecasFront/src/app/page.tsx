"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Cabinet, Logo } from "@/components";
import { useUserSession } from "@/hooks/useUserSession";

// Tela inicial (Index): boas-vindas com acesso ao login e ao cadastro
export default function Home() {
  const router = useRouter();
  const { ready, valid } = useUserSession();

  useEffect(() => {
    if (ready && valid) {
      router.replace("/galeria");
    }
  }, [ready, valid, router]);

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-6xl items-center gap-12 px-6 py-12 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
      <section className="flex flex-col items-start">
        <Logo className="text-3xl" />

        <h1 className="mt-14 font-display text-6xl font-extrabold leading-[0.88] tracking-tight sm:text-7xl lg:text-8xl">
          Registre suas peças.
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-gauge">
          Fotografe, dê nome e etiquete cada peça do seu acervo. Depois, encontre qualquer uma pela busca.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/login" className="btn-primary px-7 py-3.5 text-xl">
            Entrar na sua conta
          </Link>
          <Link href="/cadastro" className="btn-secondary px-7 py-3 text-xl">
            Criar conta
          </Link>
        </div>
      </section>

      <Cabinet className="mx-auto w-full max-w-sm lg:max-w-md" />
    </main>
  );
}
