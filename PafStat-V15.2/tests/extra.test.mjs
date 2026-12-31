import {act} from '../netlify/functions/social.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
function setup(){
 const db={users:{},groups:{}}
 const go=(i,op,more={})=>act(db,{token:String(i).repeat(64),op,protocol:2,...more},'2026-12-31')
 const [a,b,c]=[1,2,3].map(i=>go(i,'start',{name:'User'+i}).id)
 go(1,'ask',{code:b});go(2,'accept',{code:a})
 return {a,b,c,go,db}
}
test('Défi secret, pari unique et refus',()=>{
 const {a,b,c,go}=setup()
 const send=()=>go(1,'challenge15',{peer:b,q:0,answer:1}).messages15.at(-1)
 const m=send()
 assert.equal(m.answer,1)
 assert.throws(send)
 const before=go(2,'read15',{peer:a})
 assert.equal(before.messages15[0].answer,undefined)
 assert.equal(JSON.stringify(before).includes('"answer"'),false)
 assert.throws(()=>go(1,'guess15',{peer:b,message:m.id,guess:1}))
 assert.throws(()=>go(3,'guess15',{peer:a,message:m.id,guess:1}))
 const guess=()=>go(2,'guess15',{peer:a,message:m.id,guess:0})
 assert.equal(guess().messages15[0].answer,1)
 assert.throws(guess)
 assert.equal(go(1,'sync').inbox15[b],1)
 const other=send()
 assert.equal(go(2,'pass15',{peer:a,message:other.id}).messages15.at(-1).answer,undefined)
 assert.equal(go(1,'read15',{peer:b}).messages15.at(-1).pass,true)
})
test('Salon privé, invitations contrôlées et suppression',()=>{
 const {a,b,c,go,db}=setup()
 const g=go(1,'create',{name:'La ligue'}).groups[0].code
 go(3,'join',{code:g})
 assert.throws(()=>go(3,'talk',{peer:a,text:'Salut'}))
 assert.throws(()=>go(2,'talk',{peer:a,league15:g}))
 go(1,'talk',{peer:b,text:'seulement pour toi'})
 assert.equal(JSON.stringify(go(3,'sync',{peer:a})).includes('seulement pour toi'),false)
 assert.equal(go(2,'sync').messages15,undefined)
 const invite=go(1,'talk',{peer:b,league15:g}).messages15.at(-1)
 assert.equal(go(2,'accept15',{peer:a,message:invite.id}).groups[0].code,g)
 go(2,'leave',{code:g})
 assert.ok(go(2,'sync').prizes15.team)
 go(1,'leave',{code:g})
 assert.throws(()=>go(2,'accept15',{peer:a,message:invite.id}))
 go(1,'remove',{code:b})
 assert.deepEqual(db.rooms15,{})
 assert.throws(()=>go(2,'read15',{peer:a}))
})
test('Limite et suppression de profil',()=>{
 const {b,go,db}=setup()
 for(let n=0;n<55;n++)go(1,'talk',{peer:b,text:String(n)})
 assert.equal(go(1,'read15',{peer:b}).messages15.length,50)
 go(1,'delete')
 assert.deepEqual(db.rooms15,{})
})
