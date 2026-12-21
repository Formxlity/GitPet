/* Original pixel art. The playground, closet and portable SVG all use this renderer. */
const PetArt = (() => {
  const ink="#20333b", cream="#fff5cf", mint="#6ce2ae";
  const colors={X:ink,g:"#309583",s:"#4ebe94",m:mint,l:"#a4f5c4",w:"#faffec",
    b:cream,d:"#efca86",p:"#fc9981",r:"#ea6356",R:"#b3424d",y:"#ffc44d",Y:"#ffe780",
    a:"#82be4f",A:"#c8eb59",t:"#287367",v:"#6652b0",V:"#a988e8",u:"#3e3d7e"};
  const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  const group=(x,y,s,body,cls="")=>'<g class="'+cls+'" transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
  const svg=(w,h,body)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" shape-rendering="crispEdges">'+body+'</svg>';
  function grid(x,y,rows) {
    let out="";
    rows.forEach((line,j)=>{
      for(let i=0;i<line.length;){
        let end=i+1;
        while(line[i]===line[end])end++;
        if(colors[line[i]])out+=rect(x+i,y+j,end-i,1,colors[line[i]]);
        i=end;
      }
    });
    return out;
  }
  const hats={
    leaf:[-5,["........XXXX","..XXX..XwAAX",".XwAAXXAaaX.",".XXaaXaXXX..","...XXXX.....",".....XX....."]],
    berry:[-8,[".....X.XX.X.....","....XaXaaXaX....",".....XAAAaX.....","...XXraaaaXX....","..XprrraarrrX...",".XprYrrrYrrrRX..","XprrrrYrrrYrrRX.","XrrYrrrrYrrrrRX.",".XXXXXXXXXXXXX.."]],
    crown:[-7,[".......XX.......",".X....XYYX....X.","XYX...XyyX...XYX","XYYX.XyyyyX.XYYX","XyYYXyyrryyXYYyX",".XyyyyrrrryyyyX.",".XddyyyrryyyddX.",".XXXXXXXXXXXXXX."]],
    mushroom:[-9,["......XXXXXXX.....","....XXppwwwrrXX...","...XwwrrwwwrrrRX..","..XwwwrrrrrrrwwRX.",".XprrrrrwwwrrwwwRX","XrrrwwrrwwwrrrrrRX","XrrwwwrrrrrrrRRRRX","XRRRRRRRRRRRRRRRRX",".XXddddbbbbddddXX.","...XXXXXXXXXXXX..."]],
    flower:[-9,["....XX.XX....","..XXYYXYYXX..",".XYyyyyyyyYX.",".XyyXdddXyyX.","XYYXdddddXYYX","XyyXdddddXyyX",".XyyXdddXyyX.",".XYYyyyyyYYX.","..XXyyXyyXX..","....XX.XX...."]],
    wizard:[-12,["............XXXX.....","..........XXVVvvX....",".........XVVvvXXX....","........XVVvvvX......",".......XVVvYvvX......",".......XVvYYYvvX.....","......XVvvvYvvvX.....",".....XVVvvvvvvvvX....",".....XyyyyyyyyyyX....","....XXddyyyyyyddXX...","..XXVVvvvvvvvvvvuuXX.","XXVVvvvvvvvvvvvuuuuuX",".XXXXXXXXXXXXXXXXXXX."]]
  };
  function pet({stage=1,hat="leaf",sleep=false}={}) {
    let out="";
    const wing=stage===2?["......XX","....XXYX","..XXwYYX",".XwwYYXX","XwwYYX.X","XwYYXX..","XYYX....",".XX....."]:
      [".....XX","...XXlX","..XllmX",".XlmmXX","XmmssX.","XssXX..",".XX...."];
    out+=grid(23,18,[".......XX","......XmX",".....XlmX","..XXXmmgX",".XlmmmsX.","XmmssgX..","XggggX...","XXXXX...."]);
    if(stage)out+=group(23,14,1,'<g class="wing">'+grid(0,0,wing)+'</g>');
    out+=grid(4,11,[".......XXXXXXXX......",".....XXllmmmmmmXX....","....XllmmmmmmmmmsX...","...XllmmmmmmmmmmssX..",
      "...XlmmmbbbbbmmmsgX..","..XlmmmbwwbbbbmmssgX.","..XmmmbwwbbbbbmmssgX.",".XmmmbwwbbbbbbbbmsgX.",
      ".XmmmbwbbbbbbbbbmsgX.",".XmmmbbbbbbbbbbbmsgX.",".XsmmbbbbbbbbbbbmsgX.",".XsmmbbbbbbbbbbbmsgX.",
      "..XggmbbbbbbbbbdsgX..","..XsggsbbbbbbbddsgX..","..XmmggddddddddsggX..","..XmmsXXXXXXXXXmmgX..","..XXXXX.......XXXXX.."]);
    out+=grid(5,17,[".XX.............XX.","XlmX...........XlmX","XmmX...........XmmX","XsgX...........XsgX",".XX.............XX."]);
    if(stage)out+=grid(6,14,[".XXXXXXXXXXXXXXXX.",".XprrrrrrrrrrrrrX.","..XrrrrrrrrrrRRX..","...XXXXXXXXXXrrXX.",".............XrrRX","..............XXX."]);
    out+='<g class="head">'+grid(2,0,[
      "...XXX...........XXX....","..XllX..........XllmX...","..XlmX..XXXXXXXXXlmX....",
      "..XmmsXXllmmmmmmlmmXX...","..XsmlwllmmmmmmmmmmssXX.",
      "...XllwlmmmmmmmmmmmmssX.","..XllwlmmmmmmmmmmmmmmsX.",".XllwlmmmmmmmmmmmmmmmmsX",
      ".XllmmmmmmmmmmmmmmmmmmsX","XllmmmmmmmmmmmmmmmmmmmsX","XlmmmmmmmmmmmmmmmmmmmmsX",
      "XmmmmmmbbbbbbbbbmmmmmmsX","XmmppmbwwwwbbbbbbmppmmsX","XsmppbwwbbbbbbbbbbppmsgX",
      ".XssmbbbbbbbbbbbbbbmggX.","..XXsbbbbbbbbbbbbbdgXX..","....XXXdddddddddXXXX....",".......XXXXXXXXX........"]);
    out+=grid(12,12,["X.X.X",".XXX."]);
    out+='<g class="eyes">'+(sleep?grid(6,9,["X..X......X..X",".XX........XX."]):grid(7,8,[".XX.......XX.","XwX.......XwX","XXX.......XXX",".XX.......XX."]))+'</g>';
    const [y,rows]=hats[hat]||hats.leaf;
    out+=grid(14-Math.floor(rows[0].length/2),y+3,rows)+'</g>';
    if(stage===2)out+=grid(12,19,["..X..",".XYX.","XYYYX",".XyX.","..X.."]);
    return out;
  }
  function avatar(opts) {return svg(42,43,group(5,11,1,pet(opts)));}
  function scenery(night=false) {
    const c=night?["#303367","#424982","#595898","#8273a4","#9e8db5","#a799c9","#74629a","#4c5288","#343f70","#223351","#13243e","#274966","#33737b","#659b78","#51826a","#344d57","#222c45"]:
      ["#87d9ef","#98e3f0","#adeaf2","#c5f1f4","#e2faf4","#fffbe7","#c9e3ec","#8fbdd7","#759fb6","#47878a","#2a6666","#69bfbd","#80d9c7","#c2e578","#91cb61","#4c9762","#305758"];
    let seed=741;
    const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
    let a=rect(0,0,400,224,c[0]);
    [28,52,79,102].forEach((y,i)=>a+=rect(0,y,400,140-y,c[i+1]));
    if(night)for(let i=0;i<64;i++){
      let x=rand(400),y=rand(94);
      a+=rect(x,y,1,1,"#fff4ca");
      if(i%6===0)a+=rect(x-1,y,3,1,"#fff4ca")+rect(x,y-1,1,3,"#fff4ca");
    }
    for(let y=-17;y<=17;y++){
      const r=Math.floor(Math.sqrt(300-y*y));
      a+=rect(319-r,45+y,2*r,1,night?"#ffedbf":"#fff6a1");
    }
    if(night) for(let y=-13;y<=13;y++){
      const r=Math.floor(Math.sqrt(176-y*y));
      a+=rect(326-r,40+y,2*r,1,c[1]);
    }
    function cloud(x,y,s) {
      return group(x,y,s,rect(0,10,48,3,c[5])+rect(5,7,38,4,c[5])+rect(9,5,20,3,c[5])+
        rect(13,2,13,4,c[5])+rect(16,0,8,3,c[5])+rect(31,4,7,4,c[5])+rect(5,13,38,2,c[6]));
    }
    a+='<g class="cloud">'+cloud(13,44,1.5)+cloud(251,21,1)+cloud(298,56,1.65)+cloud(93,23,.8)+cloud(109,61,.9)+'</g>';
    const ridge=(points,col,step,snow)=>{
      for(let i=1;i<points.length;i++){
        const [x0,y0]=points[i-1],[x1,y1]=points[i];
        for(let x=x0;x<x1;x+=step){
          const y=Math.round((y0+(x-x0)*(y1-y0)/(x1-x0))/2)*2;
          a+=rect(x,y,step,155-y,col);
          if(snow&&y<103)a+=rect(x,y,step,Math.min(103-y,rand(6)+6),c[6]);
        }
      }
    };
    ridge([[0,100],[30,74],[57,94],[81,67],[127,111],[157,92],[184,113],[264,77],[282,93],[313,70],[350,104],[396,62],[400,65]],c[7],3,true);
    ridge([[0,79],[33,113],[53,93],[105,126],[130,104],[191,143],[245,116],[264,129],[309,97],[339,130],[387,93],[400,103]],c[8],3,false);
    a+=rect(0,137,400,55,c[11])+rect(0,140,400,8,c[12]);
    for(let i=0;i<56;i++)a+=rect(rand(400),138+rand(40),3+rand(24),1,i%4?c[12]:c[4]);
    function pine(x,y,s,col){
      let tree=rect(-1,-11,3,11,col);
      for(let j=0;j<3;j++)for(let r=0;r<6;r++){
        const w=1+Math.floor(r*(j+3)/3);
        tree+=rect(-w,-28+j*6+r*2,w*2+1,2,col);
      }
      return group(x,y,s,tree);
    }
    for(let side=0;side<2;side++){
      for(let x=0;x<147;x+=3){
        const y=113+Math.floor(x*.23)+rand(4);
        a+=rect(side?397-x:x,y,3,150-y,c[9]);
        if(x%9===0)a+=pine(side?400-x:x,y,.35+rand(3)*.1,c[9]);
      }
      for(let x=0;x<102;x+=8)a+=pine(side?400-x:x,159+Math.floor(x*.08),.7+rand(9)*.1,c[10]);
    }
    a+=rect(0,161,400,16,c[15]);
    for(let i=0;i<62;i++){
      let x=i*7-6,y=150+rand(14);
      a+=rect(x,y,12,165-y,c[15])+rect(x+3,y-3,6,3,c[15])+rect(x+2,y,3,2,c[14]);
    }
    a+=rect(0,171,400,53,c[14])+rect(0,178,400,17,c[13])+rect(0,202,400,22,c[15]);
    for(let i=0;i<100;i++)a+=rect(rand(400),172+rand(32),rand(10)+2,2,i%2?c[13]:c[14]);
    for(const [x,s] of [[9,3.7],[34,2.5],[380,3.2],[398,4.6],[354,2.4],[63,1.65]])a+=pine(x,177,s,c[10]);
    for(let i=0;i<36;i++){
      const x=rand(400),y=174+rand(32);
      if(x>133&&x<264)continue;
      a+=rect(x,y,2,5,c[15])+rect(x-2,y+2,2,2,c[15])+rect(x-2,y-2,6,3,i%2?"#ff987d":"#ffeda3")+rect(x,y-3,2,4,"#ffe270");
    }
    for(let x=0;x<400;x+=5){
      const y=199+rand(7);
      a+=rect(x,y,5,6,c[14])+rect(x,y+6,5,5,c[15])+rect(x,y+11,5,15,c[16]);
      if(rand(3)===0)a+=rect(x,214+rand(8),4,2,c[15]);
    }
    return a;
  }
  const backdropCache=[];
  function scene(opts) {
    const n=Number(!!opts.night);
    if(!backdropCache[n])backdropCache[n]=scenery(n===1);
    const size=opts.stage===0?2.8:3.45;
    let b=backdropCache[n]+rect(146,186,108,6,"#549659")+rect(157,192,86,3,"#549659");
    b+=group(200-14*size,189-28*size,size,'<g class="dragon">'+pet(opts)+'</g>');
    return svg(400,224,b);
  }
  const escape=s=>String(s).replace(/[<>&"']/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&apos;"}[c]));
  function card(data,save,stats,night){
    const options={...stats,hat:save.hat,night};
    const text=(x,y,t,size,color="#fff7de")=>'<text x="'+x+'" y="'+y+'" font-family="Verdana,Microsoft YaHei,sans-serif" font-size="'+size+'" fill="'+color+'" font-weight="bold">'+escape(t)+'</text>';
    const who=data.demo?"DEMO":"@"+data.login;
    const framed='<defs><clipPath id="pet-card-frame"><rect x="8" y="8" width="400" height="224"/></clipPath></defs>'+
      '<g clip-path="url(#pet-card-frame)">'+group(8,8,1,scene(options).replace(/<svg[^>]*>|<\/svg>/g,""))+'</g>';
    return svg(800,240,rect(0,0,800,240,ink)+framed+
      text(435,46,"GitPet  /  "+who,who.length>22?12:18,"#9be5be")+
      text(435,95,save.name+"  ·  Lv."+stats.level,[...save.name].length>7?18:24)+
      text(435,136,data.commits+(data.commits===1?" commit":" commits")+"   /   "+data.stars+(data.stars===1?" star":" stars"),16)+
      text(435,171,data.days+"-day streak",18,"#ffd478")+
      rect(435,195,330,12,"#43555a")+rect(435,195,330*stats.xp/50,12,mint));
  }
  return {scene,avatar,card};
})();
if(typeof module!=="undefined")module.exports=PetArt;
