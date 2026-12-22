import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/* The home page is a file of its own, which the app asks for once it is running. A visitor
   always needs it, so index.html asks for it right away, along with the app; someone already
   signed in is going to another page and doesn't. */
const homeFirst = {
  name: 'home-first',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle = {} }) {      // empty in `npm run dev`
      const home = Object.values(bundle).find(c => c.name === 'Home')
      if (!home) return []
      const parts = [home, ...home.imports.map(f => bundle[f]).filter(c => !c.isEntry)]
      const files = parts.flatMap(c => [c.fileName, ...c.viteMetadata.importedCss]).map(f => `/${f}`)
      return [{ tag: 'script', injectTo: 'head-prepend', children: `
      if (!location.hash && !localStorage.getItem('stridian.token')) ${JSON.stringify(files)}.forEach(href => {
        const css = href.endsWith('.css')
        document.head.append(Object.assign(document.createElement('link'), { rel: css ? 'preload' : 'modulepreload', as: css ? 'style' : 'script', crossOrigin: '', href }))
      })
    ` }]
    },
  },
}

export default defineConfig({
  plugins: [react(), homeFirst],
  define: {
    // true only in builds Vercel makes, so a copy built and served on a laptop never
    // asks for Vercel's analytics script (it isn't there, and would 404)
    __ON_VERCEL__: JSON.stringify(Boolean(process.env.VERCEL)),
  },
  server: {
    // the React dev server calls /api/... and Vite forwards it to FastAPI,
    // so the browser sees one origin and CORS never comes into it
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
})
