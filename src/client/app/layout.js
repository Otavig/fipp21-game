import { Bodoni_Moda, Figtree } from "next/font/google";
import "./globals.css";
import AppProviders from "@/app/components/providers/AppProviders";

const display = Bodoni_Moda({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--fonte-display",
  display: "swap",
});

const texto = Figtree({
  subsets: ["latin"],
  variable: "--fonte-texto",
  display: "swap",
});

export const metadata = {
  title: "FIPP21 · Blackjack multiplayer",
  description: "Mesas de 21 em tempo real. Crie uma sala, chame a mesa e vença o crupiê.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${texto.variable}`}>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
