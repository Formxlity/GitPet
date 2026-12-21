const test=require("node:test"),assert=require("node:assert/strict");
const G=require("../game.js"),A=require("../art.js");
const basic=(commits,stars=0,best=0)=>({commits,stars,best});
const player=(commits,stars,best)=>G.progress(basic(commits,stars,best));
test("every fifth commit levels up, final form requires a streak",()=>{
  assert.equal(G.stats(player(4)).xp,40);
  assert.equal(G.stats(player(5)).level,2);
  assert.equal(G.stats(player(5)).stage,1);
  assert.equal(G.stats(player(20,0,2)).stage,1);
  assert.equal(G.stats(player(20,0,3)).stage,2);
});
test("repeat sync and lower totals do not inflate rewards",()=>{
  const profile=player(20,3,4);
  const old=G.stats(profile);
  assert.equal(old.coins,47);
  const dip=G.progress(basic(17,2,0),profile);
  assert.deepEqual(G.stats(dip),old);
  assert.deepEqual(G.stats(G.progress(basic(20,3,4),dip)),old);
  assert.equal(G.stats(G.progress(basic(21,4,1),dip)).coins,old.coins+6);
});
test("buy once, re-equip for free, do not overspend",()=>{
  const p=player(0);
  assert.ok(!G.wear(p,"wizard"));
  assert.ok(!G.wear(p,"__proto__"));
  assert.ok(G.wear(p,"berry"));
  assert.equal(G.stats(p).coins,0);
  assert.ok(G.wear(p,"leaf")&&G.wear(p,"berry"));
  const next=G.progress(basic(1),p);
  assert.equal(next.hat,"berry");assert.equal(G.stats(next).coins,1);
});
test("multiple commits in one local day, across a year boundary",()=>{
  const now=new Date(2026,0,2,15);
  const dates=[1,0,0,-1,-4].map(n=>new Date(2026,0,n,12).toISOString());
  const current=G.activity(dates,now);
  assert.equal(current.best,3);assert.equal(current.days,3);
  assert.equal(G.activity(dates,new Date(2026,0,3)).days,0);
  assert.deepEqual(G.activity([],now),{days:0,best:0,last:null});
});
test("invalid inputs do not become API paths",async()=>{
  for (const name of ["bad--name","../private","@someone","a/other","a".repeat(40),"-bad","bad-",""]){
    assert.ok(!G.username.test(name));
    await assert.rejects(G.github(name,()=>assert.fail()),/用户名/);
  }
  assert.ok(!G.isSnapshot({}));
});
test("only public author totals and non-fork stars",async()=>{
  let requests=0;
  const result=await G.github("seed",async (url,opts)=>{
    requests++;
    assert.equal(opts.credentials,"omit");
    assert.ok(url.startsWith("https://api.github.com/"));
    return {ok:true,json:async()=>url.includes("search/")?
      {total_count:101,items:[{commit:{author:{date:new Date().toISOString()}}}]}:
      url.includes("repos?")?[{stargazers_count:99,fork:true},{stargazers_count:3,fork:false}]:
      {login:"Seed",type:"User"}};
  });
  assert.equal(requests,3);assert.equal(result.stars,3);assert.equal(result.commits,101);
  assert.equal(result.days,1);assert.ok(G.isSnapshot(result));
});
test("handle missing accounts, throttling and offline responses",async()=>{
  await assert.rejects(G.github("test",async()=>({status:404})),/找不到/);
  await assert.rejects(G.github("test",async()=>({status:403})),/限制/);
  await assert.rejects(G.github("test",async()=>{throw Error()}),/网络/);
});
test("all sprites and share cards are self-contained and text stays inert",()=>{
  for(const item of G.items){
    const p=player(100);
    G.wear(p,item.id);
    p.name="<script>&";
    const image=A.card({...G.demo,stars:1},p,G.stats(p),true);
    assert.ok(image.includes("&lt;script&gt;&amp;"));
    assert.ok(!image.includes("<script")&&!image.includes("href="));
    assert.ok(image.includes("1 star<"));
    assert.ok(A.avatar({stage:0,hat:p.hat,sleep:true}).startsWith("<svg"));
  }
});
