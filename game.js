/* Data for one local save. No credentials, GitHub writes, or private repo access. */
const PetGame = (() => {
  const items = [
    {id:"leaf", name:"双叶芽", cost:0},
    {id:"berry", name:"草莓帽", cost:12},
    {id:"mushroom", name:"蘑菇帽", cost:25},
    {id:"flower", name:"向日葵", cost:36},
    {id:"crown", name:"星光王冠", cost:55},
    {id:"wizard", name:"魔法师帽", cost:90}
  ];
  const forms = ["嫩芽龙", "飞叶龙", "星耀龙"];
  const demo = {login:"", commits:14, stars:6, days:4, best:4, last:"", demo:true};
  const username = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
  const day = date => Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()) / 86400000;
  const validCount = x => Number.isSafeInteger(x) && x >= 0;
  function activity(dates, now = new Date()) {
    const today = day(now);
    const days = [...new Set(dates.map(x=>day(new Date(x))).filter(x=>x<=today))].sort((a,b)=>b-a);
    let daysInRow=0,best=0,streak=0;
    days.forEach((d,i)=>{
      streak = days[i-1]===d+1 ? streak+1 : 1;
      best = Math.max(best,streak);
      if(today-days[0]<=1 && days[0]-d===i) daysInRow++;
    });
    return {days:daysInRow,best,last:days[0]??null};
  }
  function progress(snapshot,save={}) {
    const commits=Math.max(save.commits||0,snapshot.commits);
    const stars=Math.max(save.stars||0,snapshot.stars);
    const best=Math.max(save.best||0,snapshot.best);
    const owned=items.filter(item=>!item.cost||save.owned?.includes(item.id)).map(x=>x.id);
    return {commits,stars,best,owned,hat:owned.includes(save.hat)?save.hat:"leaf",
      name:typeof save.name==="string"&&save.name.trim()?[...save.name.trim()].slice(0,10).join(""):"青柚",
      bond:validCount(save.bond)?save.bond:0};
  }
  function stats(save) {
    const spent=items.filter(x=>save.owned.includes(x.id)).reduce((sum,x)=>sum+x.cost,0);
    return {level:1+Math.floor(save.commits/5), xp:save.commits%5*10,
      stage:save.commits>=20&&save.best>=3 ? 2 : save.commits>=5 ? 1 : 0,
      coins:Math.max(0,12+save.commits+5*save.stars-spent)};
  }
  function wear(save,id){
    const item=items.find(x=>x.id===id);
    if(!item) return false;
    if(!save.owned.includes(id)){
      if(stats(save).coins<item.cost) return false;
      save.owned.push(id);
    }
    save.hat=id;
    return true;
  }
  function isSnapshot(s){
    return !!s && typeof s.login==="string" && username.test(s.login) && [s.stars,s.commits,s.days,s.best].every(validCount)
      && (s.last===null||validCount(s.last)) && validCount(s.time);
  }
  async function github(name,request=fetch) {
    if(!username.test(name)) throw new Error("请输入正确的 GitHub 用户名，不用加 @");
    const ctrl=new AbortController(), timer=setTimeout(()=>ctrl.abort(),16000);
    async function get(path) {
      let response;
      try {
        response=await request("https://api.github.com/"+path,{
          headers:{Accept:"application/vnd.github+json"},signal:ctrl.signal,
          credentials:"omit",referrerPolicy:"no-referrer"
        });
      } catch {
        throw new Error("暂时连接不上 GitHub，请检查网络或稍后再试。");
      }
      if(response.status===404 || response.status===422)throw new Error("找不到这个用户，请检查拼写。");
      if([403,429].includes(response.status))throw new Error("GitHub 暂时限制了请求次数，请稍后再试。");
      if(!response.ok)throw new Error("GitHub 暂时无法同步，请稍后再试。");
      return response.json();
    }
    try {
      const user=await get("users/"+name);
      if(typeof user.login!=="string"||!username.test(user.login)||user.type!=="User")throw new Error("请使用个人 GitHub 用户名。");
      const login=user.login;
      const [search,repos]=await Promise.all([
        get("search/commits?q=author%3A"+login+"&sort=author-date&order=desc&per_page=100"),
        get("users/"+login+"/repos?type=owner&sort=updated&per_page=100")
      ]);
      if(search.incomplete_results||!Array.isArray(search.items)||!Array.isArray(repos))
        throw new Error("GitHub 的统计还不完整，请稍后再同步。");
      const dates=search.items.map(item=>item.commit?.author?.date).filter(Boolean);
      const stars=repos.filter(r=>!r.fork).reduce((n,r)=>n+r.stargazers_count,0);
      const result={login,commits:search.total_count,stars,...activity(dates),time:Date.now()};
      if(!isSnapshot(result))throw new Error("没有收到完整的公开数据。");
      return result;
    } finally {clearTimeout(timer); ctrl.abort();}
  }
  return {items,forms,demo,username,day,activity,progress,stats,wear,github,isSnapshot};
})();
if(typeof module!=="undefined")module.exports=PetGame;
