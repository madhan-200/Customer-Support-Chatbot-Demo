import {build} from 'esbuild'
import {mkdir} from 'node:fs/promises'
await mkdir('work', {recursive:true})
await build({entryPoints:['tests/audit.ts'],platform:'node',bundle:true,outfile:'work/check.cjs'})
await import('../work/check.cjs')
