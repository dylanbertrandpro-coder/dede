import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read,existsSync as exists} from 'node:fs'
import {execFileSync} from 'node:child_process'
test('Fichiers publics et démarrage hors ligne',()=>{
 const html=read('public/index.html','utf8')
 const sw=read('public/sw.js','utf8')
 for(const [,file] of [...html.matchAll(/(?:src|href)="\/([^"]+)"/g), ...sw.matchAll(/"\/([\w.-]+)"/g)])
  assert.ok(exists('public/'+file),file)
 for(const file of ['app.js','sw.js','local-face.js'])execFileSync(process.execPath,['--check','public/'+file])
 assert.match(read('public/app.js','utf8'),/const localDemo=false/)
 assert.ok(exists('public/dm.woff2'))
 assert.ok(exists('public/_headers'))
})
