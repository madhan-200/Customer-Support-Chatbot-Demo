import { build, context } from 'esbuild'
import { cp, rm, mkdir } from 'node:fs/promises'

await rm('dist', { recursive: true, force: true })
await mkdir('dist')
await cp('public', 'dist', { recursive:true })
const options = {
  entryPoints: ['app/main.tsx'],
  outdir: 'dist',
  bundle: true,
  minify: true,
  jsx: 'automatic',
  external: ['/hero.webp'],
  define: {'process.env.NODE_ENV':'"production"'},
  logLevel: 'info'
}
if (process.argv.includes('--serve')) {
  const ctx = await context(options)
  await ctx.watch()
  await ctx.serve({ servedir: 'dist', host: '127.0.0.1', port: 3000 })
} else {
  await build(options)
}
