"use client";

import { removeProject } from "./actions";

export function DeleteProjectButton({ id, title }: { id: string; title: string }) {
  return (
    <form action={removeProject} onSubmit={(e) => { if (!confirm(`Supprimer « ${title} » et ses photos ? C'est définitif.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="min-h-11 px-2 text-sm font-semibold text-mute underline hover:text-ink" aria-label={`Supprimer le chantier ${title}`}>
        Supprimer
      </button>
    </form>
  );
}
