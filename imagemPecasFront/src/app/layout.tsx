import type { Metadata } from "next";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/700.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import { NotificationContainer } from "@/components";
import "./globals.css";

export const metadata: Metadata = {
  title: "Galeria | Registre suas peças",
  description: "Álbum online de imagens de peças industriais",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <NotificationContainer />
      </body>
    </html>
  );
}
