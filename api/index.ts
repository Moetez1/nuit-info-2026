// Vercel Function entry point. All /api/* routes are rewritten here (see vercel.json).
import { handleApi } from '../server/app'

export const config = { maxDuration: 30 }

export default {
  fetch(request: Request): Promise<Response> {
    return handleApi(request)
  },
}
