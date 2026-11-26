# Instruções do dono do repositório

## Entrega de sites

- **Em todo site, sempre envie o HTML ao usuário.** Ao terminar (e a cada
  versão nova), gere uma versão em arquivo único — CSS, JS, fontes, imagens e
  vídeos embutidos — que abra com dois cliques, sem servidor, e envie esse
  arquivo diretamente na conversa.
- Nome do arquivo: `<pasta-do-site>/<nome-do-site>-visualizacao.html`.
- Gere com um script `tools/build-single-file.py` dentro da pasta do site
  (modelo: `armazem-vale-verde/tools/build-single-file.py`), teste o arquivo
  abrindo por `file://` no navegador (sem erros, sem requisição externa) e
  faça commit dele junto com o site.
