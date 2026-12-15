import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Pas de cache incrémental R2 : le site n'utilise pas la revalidation, et R2 demanderait une carte bancaire.
export default defineCloudflareConfig({});
