import { business } from "@/data/bonellos";

/** Por quantos dias a nota consultada no Google pode ser exibida. */
const MAX_AGE_DAYS = 120;

const built = new Date(process.env.BUILD_DATE ?? business.google.checkedAt);
const checked = new Date(business.google.checkedAt);
const ageDays = (built.getTime() - checked.getTime()) / 86_400_000;

/**
 * Nota pública do Google, ou `null` se a consulta registrada estiver com mais
 * de 120 dias no momento do build — nesse caso o site mostra só o link para as
 * avaliações originais, sem números possivelmente desatualizados.
 * Usa a data do build (não a do navegador) para servidor e cliente concordarem.
 */
export const googleRating = ageDays <= MAX_AGE_DAYS ? business.google : null;
