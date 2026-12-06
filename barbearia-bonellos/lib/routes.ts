/**
 * Rotas internas. Centralizadas para que o HTML avulso (scripts/build-html.mjs)
 * possa reescrevê-las para arquivos locais.
 */
// Na exportação estática (npm run export) cada página vira uma pasta com
// index.html; a barra final faz o link funcionar em qualquer hospedagem.
const STATIC = process.env.STATIC_EXPORT === "1";

export const routes = {
  home: "/",
  careers: STATIC ? "/trabalhe-conosco/" : "/trabalhe-conosco",
} as const;
