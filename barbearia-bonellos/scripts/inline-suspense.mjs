/**
 * Coloca no lugar, já no HTML gerado, o conteúdo das seções em <Suspense>.
 *
 * O pré-render do Next.js envia cada limite <Suspense> "fora de ordem": no
 * lugar da seção fica um marcador vazio (<!--$?--><template id="B:n">), e o
 * conteúdo vai para o fim do <body>, dentro de <div hidden id="S:n">. Um
 * script do React ($RC) move o conteúdo para o lugar durante a leitura da
 * página — e o React 19 ainda agrupa essas trocas com um atraso proposital.
 * Consequências: sem JavaScript (ou para robôs que não o executam) só a
 * primeira tela aparece, e a ordem do código não é a ordem da página.
 *
 * Aqui fazemos, na geração, exatamente o que $RC faria no navegador:
 *   <!--$?--><template id="B:n"></template><!--/$-->  →  <!--$-->CONTEÚDO<!--/$-->
 * e removemos o <div hidden id="S:n"> e a chamada $RC("B:n","S:n"). O React
 * hidrata limites concluídos (<!--$-->) normalmente, em partes, como antes.
 */
export function inlineSuspense(html) {
  let moved = 0;
  for (;;) {
    const open = /<div hidden id="S:([0-9a-z]+)">/.exec(html);
    if (!open) break;
    const id = open[1];
    const start = open.index + open[0].length;
    const end = closingDiv(html, start);
    if (end < 0) throw new Error(`inline-suspense: <div hidden id="S:${id}"> sem fechamento`);
    const content = html.slice(start, end);
    html = html.slice(0, open.index) + html.slice(end + "</div>".length);
    const placeholder = `<!--$?--><template id="B:${id}"></template><!--/$-->`;
    const at = html.indexOf(placeholder);
    if (at < 0 || html.indexOf(placeholder, at + 1) >= 0) throw new Error(`inline-suspense: marcador B:${id} ausente ou repetido`);
    html = html.slice(0, at) + `<!--$-->${content}<!--/$-->` + html.slice(at + placeholder.length);
    moved++;
  }
  // Chamadas de revelação que já não têm o que revelar (e scripts que ficaram vazios).
  html = html.replace(/;?\$RC\("B:[0-9a-z]+","S:[0-9a-z]+"\)/g, "").replace(/<script><\/script>/g, "");
  if (/<!--\$\?-->/.test(html)) throw new Error("inline-suspense: sobrou limite <Suspense> pendente");
  return { html, moved };
}

/** Posição do </div> que fecha o <div> aberto antes de `from`, ignorando <script> e <style>. */
function closingDiv(html, from) {
  const re = /<div[\s>]|<\/div>|<script[\s>]|<style[\s>]/g;
  re.lastIndex = from;
  let depth = 1;
  for (let m; (m = re.exec(html)); ) {
    const t = m[0];
    if (t.startsWith("<script") || t.startsWith("<style")) {
      const close = t.startsWith("<script") ? "</script>" : "</style>";
      const i = html.indexOf(close, re.lastIndex);
      if (i < 0) return -1;
      re.lastIndex = i + close.length;
    } else if (t === "</div>") {
      if (--depth === 0) return m.index;
    } else depth++;
  }
  return -1;
}
