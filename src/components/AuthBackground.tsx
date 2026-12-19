/**
 * Arte de fundo das telas com o card de login: vertical no celular, quadrada em tela larga.
 * Fica atrás da página; a regra de .auth-bg no index.css deixa transparentes os fundos que a cobririam.
 */
export const AuthBackground = () => (
  <div aria-hidden className="auth-bg pointer-events-none fixed inset-0 -z-10 bg-background">
    <picture>
      <source media="(min-aspect-ratio: 2/3)" srcSet="/login-wide.webp" />
      <img src="/login.webp" alt="" draggable={false} className="h-full w-full select-none object-cover object-bottom" />
    </picture>
  </div>
);
