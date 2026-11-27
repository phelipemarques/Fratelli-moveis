# Pendências — Armazém Vale Verde Padaria

O que falta pedir ou confirmar com a padaria antes de publicar. Em ordem de
impacto.

## 🔴 Bloqueiam a publicação

1. **Horário de funcionamento — os dados divergem.**
   - Briefing (ficha pública): segunda a sábado, **07h às 20h**; domingo fechado.
   - Instagram da própria padaria (post "Pão quentinho" e vídeos da loja):
     **"Segunda a sábado | 06h30 às 20h"** e "Das 06:30 às 20h".
   - O site mostra **07h às 20h** (o do briefing). Confirmar qual vale e trocar em
     três lugares do `index.html`: seção Localização, rodapé e o JSON-LD
     (`"opens": "07:00"`). Também aparece no diferencial "Praticidade".

2. **Número do endereço — os dados divergem.**
   - Briefing: Av. Antônio Kucinski, **216 — Sala 02**, CEP 85807-679.
   - Instagram (bio e post): Av. Antônio Kucinski, **220**.
   - O site usa **216 — Sala 02** (o do briefing). Confirmar e, se mudar, trocar
     na seção Localização, no rodapé, no JSON-LD e nos 3 links do Google Maps.

3. **Telefone/WhatsApp (45) 99808-8050.** Veio do briefing; confirmar que é o
   número que atende pedidos pelo WhatsApp.

4. **Autorização e originais das fotos.** Todas as fotos e os dois vídeos do
   site são recortes da gravação de tela do Instagram @armazem.valeverde que
   vocês enviaram. São reais, mas:
   - a resolução máxima é ~866 px (o tamanho do post na tela); o pão do hero
     tem 356 px de origem e foi ampliado 2x. Em telas grandes e de alta
     densidade a imagem fica macia;
   - confirmar com a padaria a autorização de uso no site.

   **Pedir:** os arquivos originais (celular ou câmera) destas fotos, em JPG,
   o maior tamanho disponível, sem as artes/textos por cima:

   | Arquivo a substituir em `tools/source/` | Foto | Onde aparece |
   | --- | --- | --- |
   | `pao.png` | pães franceses (post "Pão quentinho") | hero, círculo do hero, cena Quentinho, cartão Pães, Frescor (enquanto as geradas não entram) |
   | `tortinha.png` | tortinha de pistache com frutas vermelhas | "Cada pedaço conta", cartão Tortas, mosaico Variedade |
   | `pao-de-mel.png` | pão de mel partido | "Cada pedaço conta", cartão Pão de mel, mosaico Variedade |
   | `mil-folhas.png` | mil-folhas de brigadeiro com frutas vermelhas | camadas da seção Detalhes, "Cada pedaço conta", mosaico, imagem de compartilhamento |
   | `morangoff.png` | Morangoff | cartão Bolos e doces, mosaico Variedade |
   | `fachada.png` + `clip-fachada.mp4` | fachada | Nossa história, Localização, Praticidade |
   | `mercearia.png` | prateleiras da mercearia | cartão Armazém, Perto de você |
   | `clip-cafe.mp4` | café sendo servido | cartão Café, Aconchego |

   Depois é rodar `python3 tools/prepare-assets.py` (ver README).

5. **Retirar o `noindex`** do `index.html` e completar `canonical`, `og:url` e
   `og:image` absolutos quando houver domínio (marcados com `PRÉVIA:` e
   `PRODUÇÃO:` no arquivo).

## 🟡 Conteúdo que melhora muito a página

5a. **Fotos ilustrativas no ar.** Pães na cesta, vitrine de bolos, café e
   esfihas são fotos de referência autorizadas como provisórias (ver
   `AUDITORIA-IMAGENS.md`, rodada 3). Confirmar a licença de uso antes de
   publicar, ou trocar por fotos da padaria. Enquanto houver alguma, manter a
   nota "Algumas fotos são ilustrativas." no rodapé.

5b. **Quatro imagens geradas esperando download.** Pães na cesta (hero), pão
   partido (Quentinho), mil-folhas em vista lateral (Detalhes) e esfihas
   (cartão) já foram geradas no Canva, em alta resolução, mas a rede deste
   ambiente não alcança o Canva. Links, nomes de arquivo e passo a passo em
   `AUDITORIA-IMAGENS.md`. Café com produto de padaria e pães para o cartão
   não foram gerados (cota de IA do Canva esgotada). São **ilustrativas**:
   ao usá-las, descomentar a nota do rodapé e, assim que possível, trocar por
   fotos reais da padaria.

6. **Foto de esfihas e salgados.** Não há nenhuma no Instagram. O cartão
   "Salgados e esfihas" usa, por enquanto, um bloco tipográfico em trigo.
   Com a foto (real ou a gerada), trocar o bloco marcado `ESPAÇO DE FOTO`.

7. **Bolo de pamonha e café com bolo.** Aparecem só como citação de
   comentários públicos (seção de produtos). Se a padaria confirmar que fazem
   sempre, ou em que dias, dá para virar cartão próprio. Foto ajudaria.

8. **Esfihas às quintas-feiras.** O site diz que "clientes comentam as esfihas
   de quinta-feira" e manda confirmar pelo WhatsApp. Se a padaria confirmar o
   dia fixo, o texto pode afirmar.

9. **Uma sessão de fotos de verdade** (pão saindo do forno, massa, farinha,
   vitrine, balcão, café servido). As cenas 2 e 5 foram desenhadas para elas:
   farinha caindo hoje é efeito de partículas sobre a foto do pão; com um vídeo
   real de farinha ou de massa, o efeito pode virar apoio.

10. **Logotipo oficial em vetor (SVG ou PDF).** O site usa um wordmark
    provisório (arco + ramo de trigo + "Armazém / Vale Verde" em serifa),
    desenhado a partir das artes do Instagram. Não é o logotipo oficial. Se
    houver arquivo, ele substitui o `brand__mark` e o texto no cabeçalho, o
    rodapé e o `favicon.svg`.

## ⚪ Propostas minhas, sujeitas a aprovação

11. **Instagram no rodapé.** Incluí o link para @armazem.valeverde porque o
    perfil aparece na gravação que vocês enviaram, com a fachada e o endereço
    da loja. Se não for o perfil oficial, apagar a linha no rodapé e o
    `sameAs` do JSON-LD.
12. **Textos.** Todos os textos de apoio foram escritos por mim a partir do
    que a padaria já diz em público ("Produção 100% própria", "Pão quentinho
    todos os dias", nomes e descrições dos produtos nas legendas). Nenhum preço,
    ingrediente, tempo de casa ou disponibilidade foi inventado. Vale a padaria
    ler antes de publicar.
13. **Frase do hero.** Usei "Um bom dia começa com sabor." (seção 5 do
    briefing). A alternativa "Seu dia começa aqui." também cabe na composição.
