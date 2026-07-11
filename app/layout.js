import './globals.css';

export const metadata = {
  title: 'Controle de Materiais Não Conformes',
  description: 'Sistema de controle e reserva de materiais não conformes — Elinox'
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#eef1f3] text-[#182129] font-body">{children}</body>
    </html>
  );
}
