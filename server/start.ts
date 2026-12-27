import { createServer } from 'node:http'
import sirv from 'sirv'
import { createApi } from './api.ts'

const port = Number(process.env.PORT || 4173)
const host = process.env.HOST || '127.0.0.1'
const api = createApi()
const serve = sirv('dist', { single: true })
createServer((req, res) => {
  if (req.url?.startsWith('/api/')) void api(req, res)
  else serve(req, res)
}).listen(port, host, () => console.log(`Shaybench running at http://${host}:${port}`))
