/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { handleApi } from '../server/app'

export const config = { maxDuration: 30 }

export default {
  fetch(request: Request): Promise<Response> {
    return handleApi(request)
  },
}
