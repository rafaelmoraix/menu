import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Quase todas as páginas são geradas na hora (conteúdo vem do banco);
// as poucas estáticas são servidas direto dos arquivos publicados.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
