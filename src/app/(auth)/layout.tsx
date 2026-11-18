import Brand from "@/components/common/Brand";
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <Brand />
        <div>
          <h2>
            Un avenir
            <br />
            qui te
            <br />
            <span>ressemble.</span>
          </h2>
          <p>
            Il y a plus d’une façon de trouver sa voie. Commençons par la
            tienne.
          </p>
        </div>
        <p>Études. Évolution. Nouveau départ.</p>
      </aside>
      <main id="main-content" className="auth-main">
        {children}
      </main>
    </div>
  );
}
