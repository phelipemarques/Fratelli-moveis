# Auditoria das imagens — direção de arte

Data: 26/11/2026. Folhas de contato e comparação antes/depois em
`docs/antes-depois/`.

## Diagnóstico (antes)

| Imagem | Origem | Resolução | Onde aparecia | Problema |
| --- | --- | --- | --- | --- |
| pão francês | Instagram da padaria (recorte) | 356 px | hero, cena verde, card Pães, Frescor | foto fechada demais, sem contexto; baixa resolução |
| pão de mel | Instagram (post "Pão de mel do Armazém Vale Verde") | 866 px | **círculo de fundo do hero**, Cada pedaço, card | no hero parecia um brownie solto ao lado do pão; não era da mesma "sessão" |
| tortinha de pistache | Instagram | 866 px | **círculo da frente do hero**, Cada pedaço, card Tortas | idem: terceira foto desconexa no hero |
| frios pendurados | Instagram | 680 px | Essência e "Perto de você" | salame como imagem institucional da padaria; não combina com o texto |
| café sendo servido | vídeo do Instagram | 576 px | **cena "Quentinho"**, card Café, Aconchego | a frase fala de pão e a imagem era café |
| mercearia | Instagram | 680×340 | card Armazém, "Variedade" | muito horizontal e poluída para um cartão 4:5 |
| Morangoff | Instagram (só a fatia) | 364 px | card Bolos e doces | resolução baixa; mantida por ser o produto real |
| mil-folhas | Instagram | 866 px | Detalhes (camadas), Cada pedaço, og | vista 3/4, camadas pouco definidas para a animação |
| fachada (foto e vídeo) | Instagram | 822 px | Essência, Localização, Praticidade | **correta**: comprova o estabelecimento |
| card Esfihas | — | — | cartão tipográfico verde com "ESFI/HAS" quebrado | parecia vazio |

O pão de mel foi conferido: a legenda do próprio post diz "Pão de mel do
Armazém Vale Verde". É o produto certo; a foto mostra a cobertura e o
recheio partido. Foi mantida no cartão, com enquadramento no pedaço aberto.

## O que mudou

| Seção | Antes | Depois |
| --- | --- | --- |
| Hero | pão + brownie + torta flutuando | um protagonista (espaço `hero`) e **um** círculo com detalhe da **mesma foto** (miolo e pestana) |
| Nossa história | vídeo da fachada + foto dos frios | vídeo da fachada mantido; os frios saem e entra um selo tipográfico que gira com a rolagem |
| Detalhes | foto do mil-folhas | mesma animação; a imagem agora vem do espaço `detalhes` (pronto para a foto lateral) |
| Quentinho | vídeo de café no arco | pão no arco (espaço `fornada`); a frase de apoio fala de casca e miolo |
| Cada pedaço | tortinha, pão de mel, mil-folhas | mesma sequência; a primeira entra um pouco antes para o pão não ficar em tela cheia em baixa resolução |
| Produtos | proporções diferentes (1º cartão mais baixo, café e armazém horizontais) | todos 4:5, `object-fit: cover` com `object-position` por foto; café vira o **vídeo real**; armazém vira recorte 4:5 das prateleiras reais; esfihas em bloco trigo, sem palavra quebrada |
| Diferenciais | Frescor=pão, Variedade=mercearia, Praticidade=fachada, Perto=salame, Aconchego=café | Frescor=pão, **Variedade=mosaico de 4 produtos reais**, Praticidade=fachada, **Perto de você=prateleiras reais**, Aconchego=café (quadro do vídeo real) |
| Localização | fachada com parallax que cortava o letreiro | letreiro sempre visível (enquadramento pelo topo, parallax menor, sombra) |

**Mantidas:** fachada (foto e vídeo), pão de mel, tortinha, Morangoff,
mil-folhas, vídeo do café, pão francês.
**Retiradas:** frios (do site inteiro), pão de mel e tortinha do hero, café
da cena Quentinho.
**Novas a partir de fotos reais:** detalhe do pão (hero), prateleiras 4:5
(Armazém e Perto de você), quadro do café (Aconchego).

## Imagens geradas (aguardando download)

As referências enviadas foram usadas só como direção estética: nenhuma delas
foi para o site. Seguindo a ordem de prioridade do briefing (fotos reais →
imagens originais geradas → banco de imagens), gerei quatro imagens originais
no Canva da conta conectada, com as palavras do briefing de cada seção:

| Espaço | Arquivo esperado em `tools/source/` | Imagem no Canva | Tamanho |
| --- | --- | --- | --- |
| Hero (e detalhe do círculo) | `ia-pao-cesta.jpg` | https://www.canva.com/M/MAHcD8EGDsQ | 1824×2272 |
| Quentinho | `ia-pao-partido.jpg` | https://www.canva.com/M/MAHcD2b4opQ | 2496×1664 |
| Detalhes (camadas) | `ia-mil-folhas.jpg` | https://www.canva.com/M/MAHcDy8e1t8 | 2048×2048 |
| Card Esfihas | `ia-esfihas.jpg` | https://www.canva.com/M/MAHcD3NOpWM | 1824×2272 |

**Por que ainda não estão no site:** a rede deste ambiente bloqueia os
servidores do Canva (`www.canva.com`, `media.canva.com`) e a exportação pelo
conector foi recusada por permissão. Recebi só miniaturas de 160 px, que não
servem. Duas outras (café com produto de padaria e pães para o cartão) não
foram geradas porque a cota de créditos de IA do Canva acabou.

**Para entrar:** baixar as quatro pelo Canva, salvar com o nome da tabela em
`tools/source/`, rodar `python3 tools/prepare-assets.py` e
`python3 tools/build-single-file.py`. Hero, círculo, Quentinho, Detalhes e o
cartão Pães trocam sozinhos. O cartão Esfihas precisa trocar um bloco no
`index.html` (comentário `ESPAÇO DE FOTO`). Ao usar qualquer imagem gerada,
descomentar a nota "Algumas fotos são ilustrativas." no rodapé.

## Rodada 3 — fotos de referência autorizadas (27/11/2026)

O cliente autorizou usar como **provisórias** quatro das cinco fotos de
referência que enviou. Ficam em `tools/source/ref-*.jpg` e entram pelos
espaços (`SLOTS`). O site agora mostra a nota "Algumas fotos são
ilustrativas." no rodapé.

| Foto enviada | Onde entrou |
| --- | --- |
| cesta de pães franceses | hero (arco), círculo do hero (close de um pão), cena Quentinho (crosta em close), cartão Pães, diferencial Frescor |
| vitrine com fatias de bolo e torta | cartão Bolos e doces (substitui o recorte de 364 px da Morangoff) |
| café sendo servido com croissant | cartão Café e bebidas |
| esfihas partidas com recheio | cartão Salgados e esfihas (antes só tipográfico) e primeiro close de "Cada pedaço conta" |
| interior de padaria com balcão verde | **não usada**: representaria a loja sem ser dela (o briefing proíbe) |

O vídeo real do café saiu do cartão e foi para o diferencial Aconchego.
Fotos reais mantidas: fachada (foto e vídeo), prateleiras, pão de mel,
tortinha, mil-folhas e o mosaico de Variedade.

Também corrigido nesta rodada: o bloco do pão na cena Quentinho estava sem
o `</div>` de fechamento (os closes seguintes ficavam dentro dele).

Para trocar qualquer uma por foto da padaria: salvar com o nome `ia-*` ou
substituir o `ref-*` correspondente e rodar `python3 tools/prepare-assets.py`
e `python3 tools/build-single-file.py`.

## Rodada 4 — refinamento profissional (28/11/2026)

Auditoria feita sobre o site no ar (capturas em `docs/antes-depois/rodada-4-*`).

| Seção | Elemento | Imagem | Problema | Decisão |
| --- | --- | --- | --- | --- |
| Hero | arco | cesta de pães | arco cobria parte de "COMEÇA COM" | **ajustar**: arco maior (28vw), mais à direita; título recua; no celular o arco desce para depois do título |
| Hero | círculo | close do pão (mesma foto) | grande, competindo com a cesta | **ajustar**: menor (9,5vw), preso ao canto inferior do arco |
| Nossa história | vídeo | fachada real | pequeno, sem relação com o fundo | **manter e ampliar**: metade da largura, contorno de arco deslocado, revelação que abre o arco de baixo e dos lados, legenda com marcador |
| Nossa história | selo | tipográfico | encostava no vídeo | **reposicionar** |
| Detalhes | 5 camadas | mil-folhas (Instagram, 866 px) | vista 3/4, mas morango, brigadeiro e massa folhada são identificáveis nas faixas | **manter** (produto real); a versão lateral gerada segue pendente de download |
| Quentinho | arco | crosta em close (cesta) | resolução baixa no recorte | **ajustar**: caixa maior da foto (778 px) |
| Cada pedaço | close 1 | esfihas (2000 px) | — | **manter**, zoom de entrada 1,16 |
| Cada pedaço | close 2 | tortinha (866 px) | ampliação forte em tela cheia | **ajustar**: zoom de entrada 1,06 |
| Cada pedaço | close 3 | pão de mel (866 px) | dúvida se é pão de mel | **manter**: o post da padaria diz "Pão de mel do Armazém Vale Verde"; a foto mostra a cobertura e a massa partida com recheio. Enquadramento no pedaço aberto e legenda que explica |
| Produtos | todos | — | 1º cartão maior que os outros | **padronizar**: todos 4:5, mesma largura |
| Produtos | Bolos e doces | vitrine | bandejas dominando | **recortar** nas fatias de red velvet |
| Produtos | Tortas | tortinha | morango cortado na borda | **novo recorte 4:5** com os dois morangos inteiros |
| Produtos | Café | café com croissant | croissant quase fora; um pouco escuro | **recortar** com mais croissant e clarear 7% |
| Produtos | Armazém | prateleiras reais | qualidade inferior | **manter** (é a loja real), com contraste, cor e nitidez leves |
| Diferenciais | Frescor | mesma cesta do hero | repetição | **novo enquadramento**: pães da direita, pano e trama do cesto |
| Diferenciais | Praticidade | fachada | não falava de padaria e mercearia | **trocar** pelas prateleiras reais |
| Diferenciais | Perto de você | prateleiras | — | **trocar** pela fachada real |
| Diferenciais | celular | — | imagens sumiam | **acrescentar** miniatura em arco por palavra, que abre com a rolagem |
| Localização | foto | fachada real | — | **manter**; bloco trigo deslocado atrás e 4:3 no celular |

Fotos mantidas sem mudança: fachada (foto e vídeo), pão de mel, esfihas, mil-folhas, mosaico de Variedade, vídeo do café (Aconchego).

## Rodada 5 — refinamento visual avançado (28/11/2026)

Conferência de produto × foto:

| Produto | O que a foto mostra | Situação |
| --- | --- | --- |
| Tortinha de pistache | pistache picado em volta dos morangos, creme claro | identificável; legenda mantida |
| Mil-folhas de brigadeiro com frutas vermelhas | morangos por cima, brigadeiro e massa folhada em camadas | confere; legenda mantida |
| Pão de mel | cobertura de chocolate com fios brancos e um pedaço partido com massa e recheio | confere com a legenda do post da padaria ("Pão de mel do Armazém Vale Verde") |
| Bolos e doces (vitrine, ilustrativa) | fatias de red velvet com morango e torta de chocolate | o texto do cartão descrevia a Morangoff, que não aparece; **texto ajustado**: "Fatias de bolo e tortas para levar. Entre os da casa, a Morangoff…" |
| Esfihas (ilustrativa) | esfihas fechadas, duas partidas com recheio de carne | confere |
| Café (ilustrativa) | café sendo servido, com croissant | cartão agora fecha no fio de café; o Aconchego mostra a cena aberta, com o croissant |
| Armazém | prateleiras reais | mantida |

Diferenciais — uma imagem principal por palavra, sem mosaico e sem vídeo:

| Palavra | Imagem |
| --- | --- |
| Frescor | pães da cesta, recorte próprio |
| Variedade | a vitrine inteira (vários produtos numa foto só) |
| Praticidade | prateleiras reais |
| Perto de você | fachada real |
| Aconchego | café com croissant |

O vídeo do café da padaria saiu da página (ele aparecia pequeno, escuro e
duplicava o café). Continua em `tools/source/clip-cafe.mp4`.
A vitrine ganhou um leve ajuste de balanço de branco quente (+4%) para
conversar com as outras fotos; nenhuma foto recebeu filtro verde.

## Rodada 6 — imagens e vídeo em HD (28/11/2026)

Super-resolução 4x (Real-ESRGAN "high-fidelity-4x", via ncnn na CPU) em
tortinha, pão de mel, mil-folhas, fachada, mercearia, cesta de pães, café e
vitrine; resultado em `tools/source/hd/` (até 2400 px). As esfihas já
tinham 2000 px e não passaram pelo processo. Vídeo da fachada: 23 quadros
únicos ampliados para 3288x1952, remontados em 1920x1080 e com interpolação
de movimento na câmera lenta. Comparação em recorte ampliado:
`docs/antes-depois/rodada-6-hd-detalhe.jpg`. Onde a IA aparece: o creme
liso da tortinha fica levemente "pintado" em zoom de 100%; no tamanho de
tela não se nota.
