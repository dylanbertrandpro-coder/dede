import test from "node:test";
import assert from "node:assert/strict";
import { act } from "../netlify/functions/social.mjs";
function setup() {
  let db = { groups: {}, users: {} };
  function call(i, op = "sync", opts = {}, date = "2026-12-30") {
    return act(db, { token: String(i).repeat(64), op, ...opts }, date);
  }
  let a = call(1, "start", { name: "Alice" }).id,
    b = call(2, "start", { name: "Bob" }).id;
  let code = call(1, "create", { name: "Club" }).groups[0].code;
  return { a, b, code, call };
}
test("Indépendance et sortie de ligue", () => {
  let { call, a, b, code } = setup();
  assert.equal(call(2).people[a], undefined);
  call(2, "create", { name: "Autre" });
  call(2, "join", { code });
  assert.deepEqual(call(1).people[b].days, {});
  assert.equal(call(1).groups.length, 1);
  assert.equal(call(2, "leave", { code }).people[a], undefined);
  assert.equal(call(1).people[b], undefined);
});
test("Consentement mutuel et suppression", () => {
  let { call, a, b } = setup();
  call(1, "ask", { code: b });
  assert.equal(call(2).people[a], undefined);
  assert.throws(() => call(1, "accept", { code: b }));
  call(2, "accept", { code: a });
  assert.deepEqual(call(1).friends, [b]);
  call(1, "delete");
  assert.deepEqual(call(2).friends, []);
  assert.equal(call(2).people[a], undefined);
});
test("Mois figé avant correction, général et exclusion des jours antérieurs", () => {
  let { call, a, b, code } = setup();
  call(2, "join", { code, days: { "2026-12-29": 10, "2026-12-30": 2 } });
  call(1, "sync", { days: { "2026-12-30": 3 } });
  let g = call(
    1,
    "sync",
    { days: { "2026-12-30": 1, "2027-01-01": 4 } },
    "2027-01-01",
  ).groups[0];
  assert.deepEqual(g.history["2026-12"], [
    [a, 3],
    [b, 2],
  ]);
  assert.deepEqual(g.current, [
    [a, 4],
    [b, 0],
  ]);
  assert.deepEqual(g.all, [
    [a, 5],
    [b, 2],
  ]);
});
test("Seuls les agrégats journaliers et le profil sont exposés", () => {
  let { call, a, code } = setup();
  call(1, "sync", { days: { "2026-12-30": 2 }, photo: "privée", t: "15:45" });
  let peer = call(2, "join", { code }).people[a];
  assert.deepEqual(Object.keys(peer).sort(), ["days", "face", "name", "since"]);
  assert.throws(() => call(2, "sync", { days: { "2027-01-22": 2 } }));
});
test("Portrait facultatif, partage limité et retrait",()=>{
 const {a,call,code}=setup()
 const thumb="data:image/webp;base64,UklGRabc"
 call(1,"portrait",{thumb})
 assert.equal(call(2).people[a],undefined)
 assert.equal(call(2,"join",{code}).people[a].thumb,thumb)
 assert.throws(()=>call(1,"portrait",{thumb:"https://example.org/a.jpg"}))
 call(1,"portrait",{thumb:""})
 assert.equal(call(2).people[a].thumb,undefined)
})
