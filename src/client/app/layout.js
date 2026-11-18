export const metadata = {
  title: "Jogo blackjack",
  description: "Um jogo criado como projeto da faculdade",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-br">
      <body>{children}</body>
    </html>
  );
}
