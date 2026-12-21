"use strict";
const $=id=>document.getElementById(id);
const G=PetGame,A=PetArt;
const patterns={
 heart:[".XX.XX.","XrrXrrX","XwrrrrX","XrrrrrX",".XrrrX.","..XrX..","...X..."],
 apple:["....XX.","...XaX.",".XXaXX.","XrrXrrX","XwrrrrX","XrrrrrX",".XX.XX."],
 shirt:[".XX.XX.","XbbXbbX","XlllllX","XXlllXX",".XlllX.",".XlllX.",".XXXXX."],
 plus:["..XX..","..XX..","XXXXXX","XXXXXX","..XX..","..XX.."],
 coin:["..XXX..",".XyyyX.","XywyyyX","XyyxyyX","XyyxyyX",".XyyyX.","..XXX.."],
 commit:[".......","..XXX..",".XlllX.","XXlllXX",".XlllX.","..XXX..","......."],
 star:["...X...","..XyX..","XXyyyXX","XyyyyyX",".XyyyX.",".XyXyX.","X.X.X.X"],
 fire:["...X...","..XrX..","X.XrrX.","XrryrX.","XryyyrX","XrywyrX",".XXXXX."],
 moon:["..XXX..",".XyX...","XyyX...","XyyX...","XyyyXX.",".XyyyyX","..XXXX."],
 sun:["y..y..y","..XXX..",".XyyyX.","yXyyyXy",".XyyyX.","..XXX..","y..y..y"]
};
function icon(which){
  const rows=patterns[which],colors={X:"#20333b",r:"#fb7868",l:"#8ee4bd",b:"#f4f6dc",y:"#ffcd51",w:"#fff8d8",x:"#d49034",a:"#71b950"};
  let out='<svg aria-hidden="true" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">';
  rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(colors[ch])out+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+colors[ch]+'"/>';}));
  return out+"</svg>";
}
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
const cacheKey=name=>"gp:v1:"+(name.toLowerCase()||"_demo");
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
let toastTimer,animTimer,sleepTimer,dialogueTimer;
function toast(text){
  $("toast").hidden=false;$("toast").textContent=text;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,2700);
}
function put(k,v){
  try{localStorage.setItem(k,JSON.stringify(v));}
  catch{toast("浏览器禁止保存，进度只在当前页面有效");}
}
let data,save,stats,night=read("gp:night")===true,sleeping=false,guest=false,busy=false;
function persist(){
  if(!guest)put(cacheKey(data.login),{save,data});
}
function text(id,value){$(id).textContent=value;}
function shorten(n){return n<10000?n:n<1000000?(n/1000).toFixed(1)+"k":(n/1000000).toFixed(1)+"m";}
function say(message){
  text("speech",message);
  clearTimeout(dialogueTimer);
  dialogueTimer=setTimeout(()=>text("speech",sleeping?"呼噜… Zzz":night?"一起看星星吧！":"今天也要一起写代码吗？"),4800);
}
function draw(){
  $("touch").innerHTML=A.scene({...stats,hat:save.hat,sleep:sleeping,night}).replace("<svg ",'<svg preserveAspectRatio="xMidYMax slice" ');
  $("scene").classList.toggle("asleep",sleeping);
  $("sun").innerHTML=icon(night?"sun":"moon");
  $("sun").title=night?"切换到白天":"切换到夜晚";
}
function refresh(){
  stats=G.stats(save);
  text("name",save.name);text("level","Lv. "+stats.level);text("stage",G.forms[stats.stage]);
  text("xp",stats.xp+" / 50 XP");$("fill").style.width=stats.xp*2+"%";
  for(const [key,value] of Object.entries({stars:data.stars,commits:data.commits,coins:stats.coins,bond:save.bond})){
    text(key,shorten(value));$(key).title=value.toLocaleString();
  }
  text("streak",data.days+" 天");
  $("mode").classList.toggle("on",!data.demo);
  text("mode",guest?"访客模式":data.demo?"试玩中":"已同步");
  text("account",data.demo?"用 GitHub 养小龙":"@"+data.login);
  text("source",guest?"这是对方分享的造型，互动不会改变对方的存档。":data.demo?
    "当前为示例数据。输入用户名即可同步，无需登录。":"公开数据 · "+new Date(data.time).toLocaleString("zh-CN",{hour12:false}));
  text("simLabel",data.demo?"模拟提交":guest?"回到试玩":"刷新数据");
  $("back").hidden=data.demo;
  $("rename").hidden=guest;
  draw();persist();
}
function scheduleSleep(){
  clearTimeout(sleepTimer);
  sleepTimer=setTimeout(()=>{sleeping=true;draw();say("呼噜… Zzz");},90000);
}
function wake(){
  if(sleeping){sleeping=false;draw();}
  scheduleSleep();
}
function bounce(note,fx){
  wake();say(note);
  const el=$("scene"),badge=$("effect");
  el.classList.remove("awake");badge.classList.remove("burst");
  void el.offsetWidth;
  el.classList.add("awake");text("effect",fx);badge.classList.add("burst");
  clearTimeout(animTimer);animTimer=setTimeout(()=>el.classList.remove("awake"),590);
}
function interact(feed){
  save.bond=Math.min(99999,save.bond+(feed?2:1));text("bond",shorten(save.bond));$("bond").title=save.bond;
  persist();
  const lines=feed?["苹果脆脆的！","给你留了一半。","吃饱了，去探险！"]:["再摸一下嘛！","今天写了什么呀？","我陪你一起调试！","嘿嘿，好痒！"];
  bounce(lines[Math.floor(Math.random()*lines.length)],feed?"♥ +2":"♥ +1");
}
$("pat").onclick=$("touch").onclick=()=>interact(false);
$("feed").onclick=()=>interact(true);
$("sun").onclick=()=>{night=!night;put("gp:night",night);draw();say(night?"月亮升起来了。":"早安，松果山谷！");};
function open(title,body){
  text("title",title);$("content").innerHTML=body;text("message","");
  if(!$("modal").open)$("modal").showModal();
}
function closeDialog(){$("modal").close();}
$("close").onclick=closeDialog;
$("modal").onclick=e=>{
  const r=$("modal").getBoundingClientRect();
  if(e.target===$("modal")&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeDialog();
};
$("rename").onclick=()=>{
  open("给小龙取名",'<form id="petform"><label><input id="newname" aria-label="小龙名字" maxlength="20" required></label><button class="green">保存</button></form><p>最多 10 个字符，名字会出现在分享卡片上。</p>');
  $("newname").value=save.name;$("newname").select();
  $("petform").onsubmit=e=>{
    e.preventDefault();
    const v=$("newname").value.trim();
    if(!v||[...v].length>10)return text("message","请用 1 至 10 个字符取名");
    save.name=v;refresh();closeDialog();say("我喜欢这个名字！");
  };
};
$("closet").onclick=()=>{
  if(guest){say("回到自己的营地再换装吧！");return;}
  const options=G.items.map(x=>{
    const ready=save.owned.includes(x.id),wearing=save.hat===x.id;
    return '<button data-item="'+x.id+'" class="'+(wearing?"green":"")+'">'+A.avatar({...stats,hat:x.id})+x.name+'<small>'+(wearing?"已穿戴":ready?"穿戴":x.cost+" 金币 · 购买")+'</small></button>';
  });
  open("小龙衣柜 · "+stats.coins+" 金币",'<div class="choices">'+options.join("")+'</div><p>初始 12 金币，每个提交加 1，每颗 Star 加 5。点击购买后直接穿戴。</p>');
  document.querySelectorAll("[data-item]").forEach(el=>el.onclick=()=>{
    if(!G.wear(save,el.dataset.item))return text("message","金币还不够，再积累一些提交吧。");
    refresh();closeDialog();bounce("新造型怎么样？","✦");
  });
};
$("evolve").onclick=()=>{
  const locks=["初次见面","累计 5 个提交","20 个提交且连续 3 天"];
  open("进化图鉴",'<div class="choices">'+G.forms.map((name,i)=>'<div class="choice">'+A.avatar({stage:i,hat:i===2?"crown":"leaf"})+'<b>'+name+'</b><small>'+(i===stats.stage?"当前形态":i<stats.stage?"已解锁":locks[i])+'</small></div>').join("")+'</div><p>每个提交 +10 XP，每 50 XP 升一级。保持连续提交记录可以解锁最终形态。已解锁的形态和等级不会因为休息而倒退。</p>');
};
$("guide").onclick=()=>open("怎么玩",'<ul><li>点小龙摸摸它，或者喂一颗苹果。累计亲密度，再到衣柜挑顶帽子。</li><li>点「模拟提交」体验升级。试玩存档和 GitHub 存档分开保存。</li><li>输入 GitHub 用户名，同步公开数据。每次提交 +10 XP 和 1 金币，每颗 Star +5 金币。重复同步不会重复领奖。</li><li>累计 5 个提交长出翅膀，累计 20 个且曾连续提交 3 天可进化成星耀龙。</li><li>静置 90 秒或两天没提交，小龙就会打盹。摸摸它就能叫醒。</li><li>生成宠物卡片后可以下载 SVG，或者复制参观链接给朋友。</li></ul>');
$("privacy").onclick=()=>open("数据与存档",'<p>仅在你输入用户名、刷新数据或打开参观链接时，浏览器直接访问 GitHub 公开 API。无登录、无令牌，不读取私有仓库。</p><p>提交数使用 GitHub 作者搜索总数，通常限默认分支。连续天数按最近 100 条提交的本地日期计算，从今天或昨天起算。Star 取最近更新的最多 100 个自有公开仓库，排除 Fork。与贡献日历可能不同。</p><p>金币和等级按历史最高统计计算。名字、亲密度、装扮及上次统计保存在当前浏览器，清除网站数据会移除存档。参观链接包含用户名与公开展示的造型，不会写入对方账号。</p><p>GitPet 是独立项目，与 GitHub 没有隶属关系。</p>');
function showDemo(){
  const stored=read(cacheKey(""));
  data={...G.demo};
  if(Number.isSafeInteger(stored?.data?.commits))data.commits=Math.max(data.commits,stored.data.commits);
  save=G.progress(data,stored?.save);guest=false;sleeping=false;
  $("username").value="";$("notice").hidden=true;
  refresh();scheduleSleep();say("今天也要一起写代码吗？");
}
function showProfile(snapshot,visit=null){
  const local=read(cacheKey(snapshot.login));
  data=snapshot;guest=!!visit;
  save=G.progress(data,guest?{}:local?.save);
  if(guest){
    const hat=visit.get("hat");
    if(G.items.some(i=>i.id===hat))save.hat=hat;
    const name=visit.get("pet");
    if(name)save.name=[...name].slice(0,10).join("");
    night=visit.get("night")==="1";
  } else put("gp:last",data.login);
  sleeping=data.last===null||G.day(new Date())-data.last>=2;
  $("username").value=guest?"":data.login;
  refresh();scheduleSleep();
  say(sleeping?"Zzz… 摸摸我就醒啦":guest?"欢迎来我的营地玩！":"欢迎回来，开发者！");
}
function notice(value){$("notice").hidden=!value;text("notice",value);}
function clearVisit(){
  if(location.search)history.replaceState(null,"",location.pathname);
}
function back(){
  if(busy)return;
  clearVisit();put("gp:last","");showDemo();
}
$("back").onclick=back;
async function sync(name,visit=null){
  if(busy)return;
  name=name.trim().replace(/^@/,"");
  if(!G.username.test(name)){notice("请输入 GitHub 用户名，不用填写网址或邮箱。");return;}
  busy=true;$("sync").disabled=$("simulate").disabled=true;text("sync","同步中");notice("");
  try {
    const snapshot=await G.github(name);
    if(!visit)clearVisit();
    if($("modal").open)closeDialog();
    showProfile(snapshot,visit);
    toast(guest?"已进入好友营地":"已同步 @"+data.login);
  } catch(err) {
    notice(err.message);
    toast("同步未完成，已有进度已保留");
  } finally {
    busy=false;$("sync").disabled=$("simulate").disabled=false;text("sync","同步");
  }
}
$("connect").onsubmit=e=>{e.preventDefault();sync($("username").value);};
$("simulate").onclick=()=>{
  if(guest)return back();
  if(!data.demo)return sync(data.login);
  const old=stats;
  data.commits++;save=G.progress(data,save);refresh();
  bounce(stats.stage!==old.stage?"进化啦！":stats.level!==old.level?"升级啦！":"收到一个新提交！","+10 XP");
};
async function copy(textValue){
  try {await navigator.clipboard.writeText(textValue);text("message","已复制");}
  catch {
    let field=$("fallback");
    if(!field){field=document.createElement("textarea");field.id="fallback";$("content").append(field);}
    field.value=textValue;field.focus();field.select();text("message","请手动复制选中的内容");
  }
}
$("share").onclick=()=>{
  const card=A.card(data,save,stats,night);
  const url=new URL(location.href);url.search="";url.hash="";
  if(!data.demo)url.search=new URLSearchParams({visit:data.login,pet:save.name,hat:save.hat,night:night?"1":"0"});
  open("我的 GitPet 卡片",card+'<button class="wide gold" id="download">下载 SVG 卡片</button><button class="wide" id="md">复制 README 代码</button>'+
      (data.demo?"":'<button class="wide" id="visit">复制好友参观链接</button>')+
      "<p>把 gitpet.svg 放到仓库中与 README.md 同级的目录，再粘贴代码。卡片记录当前快照，数据变化后可重新下载。</p>"+
      (data.demo?"<p>这是试玩卡片，同步 GitHub 后可以分享好友参观链接。</p>":"<p>链接包含用户名、小龙名字和造型。好友打开后读取公开数据，互动不影响你的存档。</p>"));
  $("download").onclick=()=>{
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([card],{type:"image/svg+xml;charset=UTF-8"}));
    a.download="gitpet.svg";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
  };
  $("md").onclick=()=>copy("[![GitPet](./gitpet.svg)]("+url.href+")");
  if($("visit"))$("visit").onclick=()=>copy(url.href);
};
const visit=new URLSearchParams(location.search);
const last=read("gp:last"), cached=typeof last==="string"&&read(cacheKey(last));
if(visit.has("visit")){showDemo();sync(visit.get("visit"),visit);}
else if(G.isSnapshot(cached?.data)){
  showProfile(cached.data);say("上次的进度已恢复");
  if(G.day(new Date(cached.data.time))!==G.day(new Date()))notice("当前显示上次同步的记录，点「刷新数据」更新连续天数。");
} else showDemo();
