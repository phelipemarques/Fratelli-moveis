/**
 * Executa `fn` depois que o navegador pintar o próximo quadro.
 * Usado para trabalho que não precisa estar na primeira resposta a um toque
 * (mover o foco, medir elementos): o painel aparece primeiro, o resto vem
 * no quadro seguinte. Devolve uma função que cancela.
 */
export function afterPaint(fn: () => void): () => void {
  let timer = 0;
  const raf = requestAnimationFrame(() => {
    timer = window.setTimeout(fn, 0);
  });
  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
  };
}
