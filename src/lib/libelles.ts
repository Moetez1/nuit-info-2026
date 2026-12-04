/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { estSouvenir, type Oeuvre } from '@/data/types'

export function statutOeuvre(o: Oeuvre): string {
  return estSouvenir(o)
    ? `Souvenir du futur, une fiction. Netteté du souvenir : ${o.nettete ?? 0} %.`
    : 'Archive vérifiée.'
}
