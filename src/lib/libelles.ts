import { estSouvenir, type Oeuvre } from '@/data/types'

/** Wording shared by every place that states whether an exhibit is fact or fiction. */
export function statutOeuvre(o: Oeuvre): string {
  return estSouvenir(o)
    ? `Souvenir du futur, une fiction. Netteté du souvenir : ${o.nettete ?? 0} %.`
    : 'Archive vérifiée.'
}
