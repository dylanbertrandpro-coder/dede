import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {act} from '../netlify/functions/social.mjs'
const day='2026-12-31'
function profile(){
 const db={users:{},groups:{}}
 const send=opts=>act(db,{op:'sync',token:'a'.repeat(64),...opts},day)
 const id=send({op:'start',name:'Test',days:{[day]:4}}).id
 const read=opts=>send({protocol:2,...opts}).people[id].days[day]||0
 return {send,read}
}
test('Migration V10, journal vide, aucune perte de compteurs',()=>{
 const {read,send}=profile()
 assert.equal(read({batch:{id:randomUUID(),base:null,days:{}}}),4)
 assert.throws(()=>send({days:{}}))
 assert.equal(read({}),4)
})
test('Synchronisation rejouée une seule fois après perte réseau',()=>{
 const {read}=profile()
 const packet={batch:{id:randomUUID(),base:{[day]:4},days:{[day]:5}}}
 assert.equal(read(packet),5)
 assert.equal(read(packet),5)
 assert.equal(read({batch:{...packet.batch,id:randomUUID()}}),6)
 assert.equal(read({batch:{id:randomUUID(),base:{[day]:6},days:{}}}),0)
})
