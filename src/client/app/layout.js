import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "Jogo blackjack",
  description: "Um jogo criado como projeto da faculdade",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-br">
      <body>
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}