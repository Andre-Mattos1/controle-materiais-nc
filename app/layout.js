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
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;900&family=Barlow:wght@300;400;500;600;700&family=Bebas+Neue&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var t = localStorage.getItem('nc-theme') || 'light';
                document.documentElement.setAttribute('data-theme', t);
              } catch (e) {}
            `
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
