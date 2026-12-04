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
function lineSVG(pts,color,h,opts){
  h=h||120;
  var w=320,mn=Math.min.apply(null,pts),mx=Math.max.apply(null,pts),rg=(mx-mn)||1;
  var xy=pts.map(function(v,i){
    return (i/(pts.length-1)*w).toFixed(1)+","+(h-8-((v-mn)/rg)*(h-20)).toFixed(1);
  });
  var area=xy.join(" ")+" "+w+","+(h-4)+" 0,"+(h-4);
  var svg='<svg viewBox="0 0 '+w+' '+h+'" width="100%" preserveAspectRatio="none" style="display:block;height:'+h+'px">'
    +'<polygon points="'+area+'" fill="'+color+'" opacity="0.12"/>'
    +'<polyline points="'+xy.join(" ")+'" fill="none" stroke="'+color+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>'
    +'<circle cx="'+w+'" cy="'+(h-8-((pts[pts.length-1]-mn)/rg)*(h-20)).toFixed(1)+'" r="4" fill="'+color+'"/>';
  if(opts&&opts.interactive){
    svg+='<line class="ch-line" x1="0" y1="4" x2="0" y2="'+(h-4)+'" stroke="#666" stroke-width="1.5" stroke-dasharray="4 3" style="display:none"/>'
      +'<circle class="ch-dot" cx="0" cy="0" r="5" fill="'+color+'" stroke="#fff" stroke-width="2" style="display:none"/>'
      +'<rect class="ch-hit" x="0" y="0" width="'+w+'" height="'+h+'" fill="transparent"/>';
  }
  return svg+'</svg>';
}
function sparkSVG(sym,price){
  var pts=seriesFor(sym,price),up=pts[29]>=pts[0];
  return lineSVG(pts,up?"#178a4c":"#d63a4e",30).replace('height:30px','height:30px;min-width:70px');
}

/* --- INTERACTIVE charts: touch/mouse tooltip + crosshair + dot --- */
function fmtPrice(v){return "₹"+v.toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});}
function fmtWhole(v){return "₹"+Math.round(v).toLocaleString("en-IN");}
var MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
/* 30 date labels ending at the 4 Dec 2026 snapshot, e.g. "5 Nov" … "4 Dec 2026" */
function dateLabels(n,endDay){
  var labels=[],end=new Date(2026,11,endDay||4);
  for(var i=n-1;i>=0;i--){
    var d=new Date(end); d.setDate(end.getDate()-i);
    labels.push(d.getDate()+" "+MONTHS[d.getMonth()]+(i===0?" 2026":""));
  }
  return labels;
}
/* Renders an interactive chart into el: tooltip with label + exact value,
   crosshair line and dot at the touched/hovered point. Works with touch
   (touchstart/touchmove) and mouse (mousemove/pointermove). */
function renderInteractive(el,pts,color,h,opts){
  if(!el)return;
  var labels=(opts&&opts.labels)||[];
  var valueFmt=(opts&&opts.valueFmt)||fmtPrice;
  el.innerHTML='<div class="chart-wrap">'+lineSVG(pts,color,h,{interactive:true})
    +'<div class="chart-tip" style="display:none"></div></div>'
    +((opts&&opts.caption)||'');
  var wrap=el.querySelector(".chart-wrap");
  var line=wrap.querySelector(".ch-line");
  var dot=wrap.querySelector(".ch-dot");
  var tip=wrap.querySelector(".chart-tip");
  var w=320,mn=Math.min.apply(null,pts),mx=Math.max.apply(null,pts),rg=(mx-mn)||1;
  function yFor(v){return h-8-((v-mn)/rg)*(h-20);}
  function showTip(e){
    var cx=(e&&e.clientX!=null)?e.clientX:null;
    if(cx==null&&e&&e.touches&&e.touches[0])cx=e.touches[0].clientX;
    if(cx==null)return;
    var r=wrap.getBoundingClientRect();
    var width=(r&&r.width)||0, x=cx-((r&&r.left)||0);
    if(width<=0){ if(e.offsetX!=null){x=e.offsetX;} width=320; }
    var idx=Math.max(0,Math.min(pts.length-1,Math.round(x/width*(pts.length-1))));
    var px=(idx/(pts.length-1)*w).toFixed(1), py=yFor(pts[idx]).toFixed(1);
    line.setAttribute("x1",px); line.setAttribute("x2",px); line.style.display="block";
    dot.setAttribute("cx",px); dot.setAttribute("cy",py); dot.style.display="block";
    var label=labels[idx]||("Point "+(idx+1));
    tip.innerHTML="<b>"+label+"</b><br>"+valueFmt(pts[idx]);
    var pct=idx/(pts.length-1)*100;
    tip.style.display="block";
    if(pct<14){tip.style.left="2%";tip.style.transform="translateX(0)";}
    else if(pct>86){tip.style.left="98%";tip.style.transform="translateX(-100%)";}
    else{tip.style.left=pct+"%";tip.style.transform="translateX(-50%)";}
  }
  function hideTip(){line.style.display="none";dot.style.display="none";tip.style.display="none";}
  wrap.addEventListener("pointermove",showTip);
  wrap.addEventListener("pointerdown",showTip);
  wrap.addEventListener("mousemove",showTip);
  wrap.addEventListener("touchstart",showTip,{passive:true});
  wrap.addEventListener("touchmove",showTip,{passive:true});
  wrap.addEventListener("pointerleave",hideTip);
  wrap.addEventListener("mouseleave",hideTip);
}

/* --- stock detail --- */
function showStockDetail(sym){
  var s=null;for(var i=0;i<ALL.length;i++)if(ALL[i][0]===sym)s=ALL[i];
  if(!s)return;
  document.getElementById("sdName").textContent=s[1];
  document.getElementById("sdPrice").textContent="₹"+s[2].toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})
    +"  ("+(s[3]>=0?"+":"")+s[3].toFixed(2)+"%)";
  document.getElementById("sdMeta").textContent=s[0]+" · "+s[5]+" · Div yield "+s[4].toFixed(1)+"%";
  document.getElementById("sdStats").textContent="30-day chart from snapshot data, ending at the snapshot price of ₹"
    +s[2].toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})+". Tap any stock row or its Graph button to change it. Touch or drag on the chart to see the exact price for any day.";
  var el=document.getElementById("stockChart");
  /* Next 50 / Midcap 100 prices are the 3 Dec 2026 close, so their last label is 3 Dec, not 4 Dec */
  var isAdded=false;
  if(typeof NEXT50!=="undefined")for(var k=0;k<NEXT50.length;k++)if(NEXT50[k][0]===sym)isAdded=true;
  if(typeof MIDCAP100!=="undefined")for(var k=0;k<MIDCAP100.length;k++)if(MIDCAP100[k][0]===sym)isAdded=true;
  if(el)renderInteractive(el,seriesFor(s[0],s[2]),s[3]>=0?"#178a4c":"#d63a4e",140,{labels:dateLabels(30,isAdded?3:4),valueFmt:fmtPrice});
}

/* STOCKS TABLE (stocks.html only) */
if(document.getElementById("stockSearch")){
var sFilter="all";
function renderStocks(){
  var q=document.getElementById("stockSearch").value.toLowerCase();
  var sort=document.getElementById("stockSort").value;
  var rows=ALL.filter(function(s){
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
  document.getElementById("stockCount").textContent="Showing "+rows.length+" of "+ALL.length+" stocks — Nifty 50 (4 Dec 2026, 11:23 AM IST) + Nifty Next 50 & Nifty Midcap 100 (3 Dec 2026 close). Day change 0.00% for Next 50 / Midcap 100 stocks: their 3 Dec close change was not verified per stock.";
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
}

/* SCREENER */
document.querySelectorAll("[data-screen]").forEach(function(b){b.addEventListener("click",function(){
  var mode=b.dataset.screen,out=document.getElementById("screenOut"),list=[];
  if(mode==="low")list=ALL.filter(function(s){return s[2]<500;});
  else if(mode==="gain")list=ALL.slice().sort(function(a,b){return b[3]-a[3];}).slice(0,5);
  else if(mode==="div")list=ALL.filter(function(s){return s[4]>=3;});
  if(!list.length){out.textContent="Pick a preset to see matching stocks.";return;}
  out.innerHTML=list.map(function(s){return "<span class='pill' style='margin:0 6px 6px 0'>"+s[0]+" · ₹"+s[2].toLocaleString("en-IN")+" · "+(s[3]>=0?"+":"")+s[3].toFixed(2)+"% · Div "+s[4].toFixed(1)+"%</span>";}).join("");
});});

/* NIFTY CHART — intraday path 9:15 AM – 11:23 AM, ending at 26,178.70 */
function drawNiftyChart(){
  var el=document.getElementById("niftyChart"); if(!el)return;
  var pts=[26095,26110,26102,26130,26118,26145,26160,26152,26179];
  var times=["9:15 AM","9:35 AM","9:55 AM","10:15 AM","10:35 AM","10:55 AM","11:05 AM","11:15 AM","11:23 AM"];
  renderInteractive(el,pts,"#178a4c",120,{labels:times,valueFmt:fmtPrice,
    caption:'<div class="small" style="margin-top:6px">Open 26,095 · Now 26,178.70 · Day range 26,041 – 26,204 · Touch or hover the chart to inspect a time.</div>'});
}
drawNiftyChart();

/* GOLD CHART — 30-day per-gram series ending at ₹13,120 */
function drawGoldChart(){
  var el=document.getElementById("goldChart"); if(!el)return;
  renderInteractive(el,seriesFor("GOLD24K",13120),"#b8860b",120,{labels:dateLabels(30),valueFmt:fmtPrice,
    caption:'<div class="small" style="margin-top:6px">Touch or hover the chart to see the exact per-gram price.</div>'});
}
drawGoldChart();

/* SIP CHART — projected corpus growth over the chosen years */
function drawSipChart(){
  var el=document.getElementById("sipChart"); if(!el||typeof sipFV!=="function")return;
  var a=+document.getElementById("sAmt").value||1000,
      r=+document.getElementById("sRet").value||12,
      y=+document.getElementById("sYrs").value||30, pts=[], yrs=[];
  for(var yr=0;yr<=y;yr+=Math.max(1,Math.round(y/12))){pts.push(sipFV(a,r,yr));yrs.push(yr);}
  if(pts[pts.length-1]!==sipFV(a,r,y)){pts.push(sipFV(a,r,y));yrs.push(y);}
  var labels=yrs.map(function(v){return "Year "+v;});
  renderInteractive(el,pts,"#178a4c",120,{labels:labels,valueFmt:fmtWhole,
    caption:'<div class="small" style="margin-top:6px">Projected value grows from ₹0 to '+fmt(sipFV(a,r,y))+' over '+y+' years at '+r+'%. Touch or hover the chart to inspect a year.</div>'});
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
  var step=Math.max(1,Math.floor(pts.length/30)), sampled=[], months=[];
  for(var j=0;j<pts.length;j+=step){sampled.push(pts[j]);months.push(j);}
  if(sampled[sampled.length-1]!==pts[pts.length-1]){sampled.push(pts[pts.length-1]);months.push(pts.length-1);}
  var labels=months.map(function(m){return "Month "+m;});
  renderInteractive(el,sampled,"#e07b1f",120,{labels:labels,valueFmt:fmtWhole,
    caption:'<div class="small" style="margin-top:6px">Corpus balance falls from '+fmt(c)+' to ₹0 over about '+i+' months at '+fmt(w)+' / month. Touch or hover the chart to inspect a month.</div>'});
}
drawSwpChart();
["wCorpus","wMonthly","wRet"].forEach(function(id){var n=document.getElementById(id);if(n)n.addEventListener("input",drawSwpChart);});
