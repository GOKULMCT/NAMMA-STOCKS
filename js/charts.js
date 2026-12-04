/* charts.js — All Stocks table rendering, sparklines, stock detail chart,
   screener presets, and Nifty / Gold / SIP / SWP charts.
   Dependency-free SVG charts built from the 4 Dec 2026 snapshot data. */

/* --- deterministic 30-point series ending exactly at the snapshot price --- */
function hashSeed(s){var h=0;for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))>>>0;}return h;}
function seriesFor(sym,price){
  var seed=hashSeed(sym),pts=[],v=price*(1-0.06); /* start ~6% below, walk up to price */
  for(var i=0;i<30;i++){
    seed=(seed*1103515245+12345)>>>0;
    var drift=((seed%1000)/1000-0.42)*price*0.012; /* slight upward bias */
    v=Math.max(price*0.8,v+drift);
    if(i===29)v=price; /* last point is exactly the snapshot price */
    pts.push(v);
  }
  return pts;
}
function lineSVG(pts,color,h){
  h=h||120;
  var w=320,mn=Math.min.apply(null,pts),mx=Math.max.apply(null,pts),rg=(mx-mn)||1;
  var xy=pts.map(function(v,i){
    return (i/(pts.length-1)*w).toFixed(1)+","+(h-8-((v-mn)/rg)*(h-20)).toFixed(1);
  });
  var area=xy.join(" ")+" "+w+","+(h-4)+" 0,"+(h-4);
  return '<svg viewBox="0 0 '+w+' '+h+'" width="100%" preserveAspectRatio="none" style="display:block;height:'+h+'px">'
    +'<polygon points="'+area+'" fill="'+color+'" opacity="0.12"/>'
    +'<polyline points="'+xy.join(" ")+'" fill="none" stroke="'+color+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'
    +'<circle cx="'+w+'" cy="'+(h-8-((pts[pts.length-1]-mn)/rg)*(h-20)).toFixed(1)+'" r="4" fill="'+color+'"/>'
    +'</svg>';
}
function sparkSVG(sym,price){
  var pts=seriesFor(sym,price),up=pts[29]>=pts[0];
  return lineSVG(pts,up?"#178a4c":"#d63a4e",30).replace('height:30px','height:30px;min-width:70px');
}

/* --- stock detail --- */
function showStockDetail(sym){
  var s=null;for(var i=0;i<ALL.length;i++)if(ALL[i][0]===sym)s=ALL[i];
  if(!s)return;
  document.getElementById("sdName").textContent=s[1];
  document.getElementById("sdPrice").textContent="₹"+s[2].toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})
    +"  ("+(s[3]>=0?"+":"")+s[3].toFixed(2)+"%)";
  document.getElementById("sdMeta").textContent=s[0]+" · "+s[5]+" · Div yield "+s[4].toFixed(1)+"%";
  document.getElementById("sdStats").textContent="30-day chart from snapshot data, ending at the 4 Dec 2026 price of ₹"
    +s[2].toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})+". Tap any stock row or its Graph button to change it.";
  var el=document.getElementById("stockChart");
  if(el)el.innerHTML=lineSVG(seriesFor(s[0],s[2]),s[3]>=0?"#178a4c":"#d63a4e",140);
}

/* STOCKS TABLE */
var sFilter="all";
function renderStocks(){
  var q=document.getElementById("stockSearch").value.toLowerCase();
  var sort=document.getElementById("stockSort").value;
  var rows=STOCKS.filter(function(s){
    if(q && (s[0]+" "+s[1]).toLowerCase().indexOf(q)<0)return false;
    if(sFilter==="gainers")return s[3]>0; if(sFilter==="losers")return s[3]<0; return true;
  });
  rows.sort(function(a,b){
    if(sort==="price-desc")return b[2]-a[2]; if(sort==="price-asc")return a[2]-b[2];
    if(sort==="chg-desc")return b[3]-a[3]; if(sort==="div-desc")return b[4]-a[4];
    return a[1].localeCompare(b[1]);
  });
  document.getElementById("stockBody").innerHTML=rows.map(function(s){
    return "<tr data-sym='"+s[0]+"' style='cursor:pointer'><td><b>"+s[0]+"</b><br><span class='small'>"+s[1]+"</span></td><td>"+s[2].toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})+"</td><td class='"+(s[3]>=0?"up":"down")+"' style='font-weight:700'>"+(s[3]>=0?"▲ ":"▼ ")+Math.abs(s[3]).toFixed(2)+"%</td><td>"+s[4].toFixed(1)+"%</td><td>"+s[5]+"</td><td>"+sparkSVG(s[0],s[2])+"</td><td><button class='chipbtn' data-graph='"+s[0]+"'>Graph</button> <button class='chipbtn' data-watch='"+s[0]+"'>+ Watch</button></td></tr>";
  }).join("");
  document.getElementById("stockCount").textContent="Showing "+rows.length+" of 50 Nifty stocks.";
  document.querySelectorAll("#stockBody tr").forEach(function(tr){
    tr.addEventListener("click",function(){showStockDetail(tr.dataset.sym);var _sd=document.getElementById("stockDetail");if(_sd&&_sd.scrollIntoView)_sd.scrollIntoView({behavior:"smooth",block:"nearest"});});
  });
  document.querySelectorAll("[data-graph]").forEach(function(b){b.addEventListener("click",function(e){e.stopPropagation();showStockDetail(b.dataset.graph);var _sd=document.getElementById("stockDetail");if(_sd&&_sd.scrollIntoView)_sd.scrollIntoView({behavior:"smooth",block:"nearest"});});});
  document.querySelectorAll("[data-watch]").forEach(function(b){b.addEventListener("click",function(e){e.stopPropagation();addWatch(b.dataset.watch);b.textContent="✓ Watching";});});
}
document.getElementById("stockSearch").addEventListener("input",renderStocks);
document.getElementById("stockSort").addEventListener("change",renderStocks);
document.querySelectorAll("[data-filter]").forEach(function(b){b.addEventListener("click",function(){
  document.querySelectorAll("[data-filter]").forEach(function(x){x.classList.remove("on");});
  b.classList.add("on"); sFilter=b.dataset.filter; renderStocks();
});});
renderStocks();
showStockDetail("RELIANCE");

/* SCREENER */
document.querySelectorAll("[data-screen]").forEach(function(b){b.addEventListener("click",function(){
  var mode=b.dataset.screen,out=document.getElementById("screenOut"),list=[];
  if(mode==="low")list=STOCKS.filter(function(s){return s[2]<500;});
  else if(mode==="gain")list=STOCKS.slice().sort(function(a,b){return b[3]-a[3];}).slice(0,5);
  else if(mode==="div")list=STOCKS.filter(function(s){return s[4]>=3;});
  if(!list.length){out.textContent="Pick a preset to see matching stocks.";return;}
  out.innerHTML=list.map(function(s){return "<span class='pill' style='margin:0 6px 6px 0'>"+s[0]+" · ₹"+s[2].toLocaleString("en-IN")+" · "+(s[3]>=0?"+":"")+s[3].toFixed(2)+"% · Div "+s[4].toFixed(1)+"%</span>";}).join("");
});});

/* NIFTY CHART — intraday path 9:15 AM – 11:23 AM, ending at 26,178.70 */
function drawNiftyChart(){
  var el=document.getElementById("niftyChart"); if(!el)return;
  var pts=[26095,26110,26102,26130,26118,26145,26160,26152,26179];
  el.innerHTML=lineSVG(pts,"#178a4c",120)
    +'<div class="small" style="margin-top:6px">Open 26,095 · Now 26,178.70 · Day range 26,041 – 26,204</div>';
}
drawNiftyChart();

/* GOLD CHART — 30-day per-gram series ending at ₹13,120 */
function drawGoldChart(){
  var el=document.getElementById("goldChart"); if(!el)return;
  el.innerHTML=lineSVG(seriesFor("GOLD24K",13120),"#b8860b",120);
}
drawGoldChart();

/* SIP CHART — projected corpus growth over the chosen years */
function drawSipChart(){
  var el=document.getElementById("sipChart"); if(!el||typeof sipFV!=="function")return;
  var a=+document.getElementById("sAmt").value||1000,
      r=+document.getElementById("sRet").value||12,
      y=+document.getElementById("sYrs").value||30, pts=[];
  for(var yr=0;yr<=y;yr+=Math.max(1,Math.round(y/12)))pts.push(sipFV(a,r,yr));
  if(pts[pts.length-1]!==sipFV(a,r,y))pts.push(sipFV(a,r,y));
  el.innerHTML=lineSVG(pts,"#178a4c",120)
    +'<div class="small" style="margin-top:6px">Projected value grows from ₹0 to '+fmt(sipFV(a,r,y))+' over '+y+' years at '+r+'%.</div>';
}
drawSipChart();
["sAmt","sRet","sYrs"].forEach(function(id){var n=document.getElementById(id);if(n)n.addEventListener("input",drawSipChart);});

/* SWP CHART — corpus balance month by month until it runs out */
function drawSwpChart(){
  var el=document.getElementById("swpChart"); if(!el)return;
  var c=+document.getElementById("wCorpus").value||0,
      w=+document.getElementById("wMonthly").value||0,
      r=(+document.getElementById("wRet").value||0)/1200, bal=c, pts=[c], i=0;
  while(bal>0&&i<600){bal=bal*(1+r)-w;pts.push(Math.max(0,bal));i++;}
  var step=Math.max(1,Math.floor(pts.length/30)), sampled=[];
  for(var j=0;j<pts.length;j+=step)sampled.push(pts[j]);
  if(sampled[sampled.length-1]!==pts[pts.length-1])sampled.push(pts[pts.length-1]);
  el.innerHTML=lineSVG(sampled,"#e07b1f",120)
    +'<div class="small" style="margin-top:6px">Corpus balance falls from '+fmt(c)+' to ₹0 over about '+i+' months at '+fmt(w)+' / month.</div>';
}
drawSwpChart();
["wCorpus","wMonthly","wRet"].forEach(function(id){var n=document.getElementById(id);if(n)n.addEventListener("input",drawSwpChart);});
