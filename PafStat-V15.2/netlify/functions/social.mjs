import { getStore } from "@netlify/blobs";
import { createHash, randomBytes } from "node:crypto";
const code = () => randomBytes(5).toString("hex").toUpperCase();
const check = (v, error = "Action impossible") => {
  if (!v) throw new Error(error);
};
const notify = (u, t) => {
  if (u.enabled) u.alerts = [t, ...u.alerts].slice(0, 20);
};
const scores = (g, U, m) =>
  Object.keys(g.members)
    .map((id) => [
      id,
      Object.entries(U[id].days).reduce(
        (sum, [day, n]) =>
          sum + (day >= g.members[id] && day.startsWith(m) ? n : 0),
        0,
      ),
    ])
    .sort((a, b) => b[1] - a[1]);
export function act(db, a, today) {
  const { users: U, groups: G } = db;
  const month = today.slice(0, 7);
  check(/^[a-f0-9]{64}$/.test(a.token));
  const key = createHash("sha256").update(a.token).digest("hex");
  let u = Object.values(U).find((x) => x.key === key);
  if (!u && a.op === "start") {
    check(Object.keys(U).length < 100, "Bêta complète");
    let id = code();
    u = U[id] = {
      id,
      key,
      days: {},
      friends: [],
      requests: [],
      alerts: [],
      enabled: true,
      since: today,
    };
  }
  check(u, "Profil introuvable");
  let id = u.id;
  const mine = () => Object.values(G).filter((g) => g.members[id]);
  for (const g of mine()) {
    while (g.month < month) {
      g.history[g.month] = scores(g, U, g.month);
      for (let i in g.members)
        notify(U[i], "Classement disponible · " + g.name + " · " + g.month);
      let d = new Date(g.month + "-01");
      d.setUTCMonth(d.getUTCMonth() + 1);
      g.month = d.toISOString().slice(0, 7);
    }
  }
  const title = (max) => {
    let n = String(a.name || "").trim();
    check(
      /^[\p{L}0-9 _.'’-]+$/u.test(n) && n.length >= 2 && n.length <= max,
      "Nom invalide",
    );
    return n;
  };
  if (a.op === "start" || a.op === "rename") {
    let n = title(20);
    check(
      !Object.values(U).some(
        (v) => v !== u && v.name.toLowerCase() === n.toLowerCase(),
      ),
      "Pseudo déjà pris",
    );
    u.name = n;
    u.face = [0, 1, 2, 3].includes(a.face) ? a.face : 0;
  }
  if(a.op==="portrait"){
    check(typeof a.thumb==="string"&&a.thumb.length<=16000&&(!a.thumb||/^data:image\/(?:webp;base64,UklGR|png;base64,iVBORw0KGgo)[A-Za-z0-9+/]+=*$/.test(a.thumb)),"Miniature invalide");
    if(a.thumb)u.thumb=a.thumb;else delete u.thumb;
  }
  // Protocol 2 reads never send a journal. Only an explicit edit may lower a total.
  if(a.protocol===2){
    if(a.batch){
      const {id,days,base}=a.batch
      check(typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id))
      if(!u.recent?.includes(id)){
        const valid=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length<=12000&&
          Object.entries(o).every(([d,n])=>/^\d{4}-\d\d-\d\d$/.test(d)&&d<=today&&new Date(d).toISOString().startsWith(d)&&Number.isSafeInteger(n)&&n>0&&n<=9999)
        check(valid(days)&&(base===null||valid(base)),'Calendrier invalide')
        for(const day of new Set([...Object.keys(days),...Object.keys(base||{})])){
          const previous=u.days[day]||0,local=days[day]||0
          const next=base===null?Math.max(previous,local):Math.max(0,previous+local-(base[day]||0))
          check(next<=9999,'Limite journalière atteinte')
          if(next)u.days[day]=next
          else delete u.days[day]
        }
        check(Object.keys(u.days).length<=12000)
        u.recent=[id,...(u.recent||[])].slice(0,128)
      }
    }
    u.protocol=2
  }
  else if (a.days) {
    check(!u.protocol,'Actualise PafStat avant de synchroniser.')
    const beforeDays=u.days;

    check(Object.keys(a.days).length <= 12000);
    u.days = {};
    for (let [d, n] of Object.entries(a.days)) {
      check(
        /^\d{4}-\d\d-\d\d$/.test(d) &&
          d <= today &&
          new Date(d).toISOString().startsWith(d) &&
          Number.isSafeInteger(n) &&
          n > 0 &&
          n <= 9999,
        "Date ou quantité invalide",
      );
      u.days[d] = n;
    }
    if(!Object.keys(a.days).length)u.days=beforeDays;
  }
  const target = String(a.code || "").toUpperCase(),
    v = U[target];
  if (["ask", "accept", "remove", "reject"].includes(a.op)) {
    check(v && v !== u, "Code ami invalide");
    if (a.op === "ask") {
      check(
        !v.requests.includes(id) &&
          !u.friends.includes(target) &&
          !u.requests.includes(target),
        "Demande ou amitié déjà existante",
      );
      v.requests.push(id);
      notify(v, "Nouvelle demande d’ami");
    } else if (a.op === "accept") {
      check(u.requests.includes(target));
      u.friends.push(target);
      v.friends.push(id);
      notify(v, "Demande acceptée");
    } else if (a.op === "remove") {
      u.friends = u.friends.filter((i) => i !== target);
      v.friends = v.friends.filter((i) => i !== id);
    }
    if (a.op !== "ask") u.requests = u.requests.filter((i) => i !== target);
  }
  if (a.op === "create" || a.op === "join") {
    check(mine().length < 12, "Limite de 12 ligues");
    if (a.op === "create") {
      let c = code();
      G[c] = {
        code: c,
        name: title(30),
        members: { [id]: today },
        month,
        history: {},
      };
    } else {
      let g = G[target];
      check(g && !g.members[id], "Code invalide ou ligue déjà rejointe");
      for (let i in g.members) notify(U[i], "Nouveau membre · " + g.name);
      g.members[id] = today;
    }
  }
  const roomKey=peer=>[id,peer].sort().join(':')
  const rooms=db.rooms15??={}
  if(a.op==='remove') delete rooms[roomKey(target)]
  if(a.op==='delete')for(const k of Object.keys(rooms))if(k.split(':').includes(id))delete rooms[k]
  u.prizes15??={}
  if(mine().length)u.prizes15.team=true
  if(a.styled15===true||u.thumb)u.prizes15.style=true
  if(today.slice(5)==='12-31'||today.slice(5)<='01-02')u.prizes15.nye=true
  const canChat=peer=>u.friends.includes(peer)&&U[peer]?.friends.includes(id)
  const peer=a.peer
  if(['talk','read15','accept15','challenge15','guess15','pass15'].includes(a.op)){
    check(canChat(peer),'Conversation réservée aux amis.')
    const log=rooms[roomKey(peer)]??=[]
    if(a.op==='talk'||a.op==='challenge15'){
      const m={from:id,at:Date.now(),id:code()}
      if(a.op==='challenge15'){
        check(Number.isInteger(a.q)&&a.q>=0&&a.q<12&&[0,1].includes(a.answer),'Choix invalide.')
        check(!log.some(m=>m.from===id&&m.q!==undefined&&m.guess===undefined&&!m.pass),'Un défi est déjà en attente.')
        m.q=a.q;m.answer=a.answer
      }else if(a.league15){
        const g=G[a.league15]
        check(g?.members?.[id]&&!g.members[peer],'Ligue indisponible ou ami déjà membre.')
        m.league=g.code;m.title=g.name
      }else{
        check(typeof a.text==='string'&&a.text.trim()&&a.text.length<=400,'Message vide ou trop long.')
        m.text=a.text.trim()
      }
      log.push(m)
      if(log.length>50)log.shift()
    }else if(a.op==='guess15'||a.op==='pass15'){
      const m=log.find(m=>m.id===a.message&&m.from===peer&&m.q!==undefined)
      check(m&&!m.pass&&m.guess===undefined,'Défi indisponible ou terminé.')
      if(a.op==='pass15'){m.pass=true;delete m.answer}
      else{check([0,1].includes(a.guess),'Pari invalide.');m.guess=a.guess}
      m.resultUnread=true
    }else if(a.op==='accept15'){
      const m=log.find(m=>m.id===a.message&&m.from===peer&&m.league)
      const g=G[m?.league]
      check(g?.members?.[peer]&&!g.members[id],'Invitation expirée ou déjà acceptée.')
      check(mine().length<12,'Limite de 12 ligues')
      for(const i in g.members)notify(U[i],'Nouveau membre · '+g.name)
      g.members[id]=today
    }
    for(const m of log)if(m.from===peer)m.read=true;else if(m.resultUnread)m.resultUnread=false
  }
  const inbox15={}
  for(const p of u.friends)if(canChat(p)){
    const log=rooms[roomKey(p)]||[]
    inbox15[p]=log.filter(m=>m.from===p?!m.read:m.resultUnread).length
  }
  const messages15=canChat(peer)?(rooms[roomKey(peer)]||[]).map(m=>{
    if(m.q!==undefined&&m.from!==id&&m.guess===undefined){const {answer,...hidden}=m;return hidden}
    if(!m.league)return m
    const g=G[m.league]
    return {...m,expired:!g?.members?.[m.from],joined:!!(g?.members?.[id]&&g?.members?.[peer])}
  }):undefined
  if (a.op === "leave" || a.op === "delete") {
    for (let g of mine())
      if (a.op === "delete" || g.code === target) {
        delete g.members[id];
        for (let m in g.history)
          g.history[m] = g.history[m].filter(([i]) => i !== id);
        if (!Object.keys(g.members).length) delete G[g.code];
      }
    if (a.op === "delete") {
      for (let p of Object.values(U))
        for (let k of ["requests", "friends"])
          p[k] = p[k].filter((i) => i !== id);
      delete U[id];
      return { deleted: true };
    }
  }
  if (a.op === "clear") u.alerts = [];
  if (a.op === "toggle") {
    u.enabled = !u.enabled;
    u.alerts = [];
  }
  const people = {};
  const groups = mine().map((g) => ({
    ...g,
    current: scores(g, U, month),
    all: scores(g, U, ""),
  }));
  for (let i of [
    id,
    ...u.friends,
    ...groups.flatMap((g) => Object.keys(g.members)),
  ]) {
    const { name, face, days, since } = U[i];
    people[i] = { name, face, days, since }; if(U[i].thumb)people[i].thumb=U[i].thumb;
  }
  return {
    protocol:2,prizes15:u.prizes15,inbox15,messages15,
    id,
    people,
    groups,
    enabled: u.enabled,
    alerts: u.alerts,
    friends: u.friends,
    requests: u.requests.map((i) => [i, U[i].name]),
  };
}
export default async function handle(req) {
  const send = (d, s = 200) =>
    Response.json(d, {
      status: s,
      headers: { "Cache-Control": "private, no-store" },
    });
  if (
    req.method !== "POST" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return send({}, 405);
  try {
    const raw = await req.text();
    if (raw.length > 280000) return send({}, 413);
    const a = JSON.parse(raw),
      store = getStore({
        name: "pafstat-social",
        region: "eu-central-1",
        consistency: "strong",
      });
    const day = new Date().toLocaleDateString("sv-SE", {
      timeZone: "Europe/Paris",
    });
    for (let i = 0; i < 6; i++) {
      let old = await store.getWithMetadata("club", { type: "json" });
      let db = old?.data || { users: {}, groups: {} },
        before = JSON.stringify(db),
        out;
      try {
        out = act(db, a, day);
      } catch (e) {
        return send({ error: e.message }, 400);
      }
      if (JSON.stringify(db) === before) return send(out);
      let r = await store.setJSON(
        "club",
        db,
        old ? { onlyIfMatch: old.etag } : { onlyIfNew: true },
      );
      if (r.modified) return send(out);
    }
  } catch {}
  return send({ error: "Service temporairement indisponible" }, 503);
}
