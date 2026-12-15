"use client";

/** Dernier recours, si la mise en page elle-même échoue : HTML minimal, sans dépendance. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="fr-BE">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#121211", color: "#f2f0eb", fontFamily: "system-ui, sans-serif", textAlign: "center", padding: 20 }}>
        <div>
          <h1 style={{ fontSize: 36, margin: "0 0 12px" }}>Révélo est momentanément indisponible</h1>
          <p style={{ margin: "0 0 24px", color: "#d9d6cf" }}>Réessayez dans quelques instants.</p>
          <button type="button" onClick={reset} style={{ minHeight: 48, padding: "0 24px", background: "#FFC400", color: "#141414", border: 0, borderRadius: 4, fontWeight: 800, cursor: "pointer" }}>
            Réessayer
          </button>
        </div>
      </body>
    </html>
  );
}
