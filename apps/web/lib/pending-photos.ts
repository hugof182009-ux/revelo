/**
 * Photos choisies sur la page d'accueil, gardées en mémoire le temps
 * de la navigation vers le studio (rien n'est envoyé nulle part).
 */
export interface PendingPhotos {
  before?: File;
  after?: File;
}

let pending: PendingPhotos = {};

export function setPendingPhotos(photos: PendingPhotos): void {
  pending = { ...photos };
}

export function takePendingPhotos(): PendingPhotos {
  const out = pending;
  pending = {};
  return out;
}
