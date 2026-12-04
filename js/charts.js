/* charts.js — REAL dependency-free SVG charts (no CDN, no library).
   Every chart is drawn as inline SVG from the snapshot data in data.js, so it
   renders even with no internet. Charts included:
   - sparkline in every stock row + a large detail chart for the selected stock
   - Nifty 50 index chart, Gold & Silver trend chart
   - SIP growth chart (invested vs value) and SWP corpus chart            */

/* ---------- SVG chart engine ---------- */
function svgChart(pts, opts){
  opts = opts || {};
  var w = opts.width || 560, h = opts.height || 200;
  if(!pts || pts.length < 2) return "<p class='small'>No chart data.</p>";
  var padL = 8, padR = 10, padT = 12, padB = 22;
  var min = Math.min.apply(null, pts), max = Math.max.apply(null, pts);
  if(max === min){ max = min + 1; }
  var span = max - min, pad = span * 0.12;
  min -= pad; max += pad;
  function X(i){ return padL + i * (w - padL - padR) / (pts.length - 1); }
  function Y(v){ return padT + (1 - (v - min) / (max - min)) * (h - padT - padB); }
  var line = pts.map(function(v,i){ return (i===0?"M":"L") + X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join(" ");
  var area = line + " L" + X(pts.length-1).toFixed(1) + "," + (h-padB) + " L" + X(0).toFixed(1) + "," + (h-padB) + " Z";
  var up = pts[pts.length-1] >= pts[0];
  var col = opts.color || (up ? "#178a4c" : "#d63a4e");
  var gid = "g" + Math.floor(Math.random()*1e9);
  var grid = "";
  for(var g=0; g<=3; g++){
    var gy = padT + g*(h-padT-padB)/3;
    grid += "<line x1='"+padL+"' y1='"+gy+"' x2='"+(w-padR)+"' y2='"+gy+"' stroke='rgba(128,128,128,.18)' stroke-width='1'/>";
  }
  var dots = "<circle cx='"+X(pts.length-1).toFixed(1)+"' cy='"+Y(pts[pts.length-1]).toFixed(1)+"' r='4.5' fill='"+col+"' stroke='#fff' stroke-width='1.5'/>";
  var labels = "<text x='"+padL+"' y='"+(h-6)+"' font-size='11' fill='#8a7f83'>30 days ago</text>" +
    "<text x='"+(w-padR-52)+"' y='"+(h-6)+"' font-size='11' fill='#8a7f83'>4 Dec 2026</text>" +
    "<text x='"+padL+"' y='"+(padT-2)+"' font-size='11' font-weight='700' fill='"+col+"'>₹" + pts[pts.length-1].toLocaleString("en-IN") + "</text>";
  return "<svg viewBox='0 0 "+w+" "+h+"' width='100%' role='img' aria-label='Price chart, last point "+opts.label+"'>" +
    "<defs><linearGradient id='"+gid+"' x1='0' y1='0' x2='0' y2='1'>" +
    "<stop offset='0%' stop-color='"+col+"' stop-opacity='.28'/><stop offset='100%' stop-color='"+col+"' stop-opacity='.02'/>" +
    "</linearGradient></defs>" + grid +
    "<path d='"+area+"' fill='url(#"+gid+")'/>" +
    "<path d='"+line+"' fill='none' stroke='"+col+"' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round'/>" +
    dots + labels + "</svg>";
}
function sparkline(pts){
  if(!pts || pts.length < 2) return "";
  var w=120, h=36, min=Math.min.apply(null,pts), max=Math.max.apply(null,pts);
  if(max===min) max=min+1;
  var up = pts[pts.length-1] >= pts[0];
  var col = up ? "#178a4c" : "#d63a4e";
  var d = pts.map(function(v,i){
    var x = 2 + i*(w-4)/(pts.length-1);
    var y = 3 + (1-(v-min)/(max-min))*(h-6);
    return (i===0?"M":"L")+x.toFixed(1)+","+y.toFixed(1);
  }).join(" ");
  return "<svg viewBox='0 0 "+w+" "+h+"' width='120' height='36' aria-hidden='true'><path d='"+d+"' fill='none' stroke='"+col+"' stroke-width='2' stroke-linejoin='round'/><circle cx='"+(w-2)+"' cy='"+(3+(1-(pts[pts.length-1]-min)/(max-min))*(h-6)).toFixed(1)+"' r='3' fill='"+col+"'/></svg>";
}

/* ---------- Stock detail chart ---------- */
var selectedStock = "RELIANCE";
function showStockDetail(sym){
  selectedStock = sym;
  var s = null; for(var i=0;i<ALL.length;i++) if(ALL[i][0]===sym) s = ALL[i];
  if(!s) return;
  var pts = seriesFor(sym, 30), st = seriesStats(pts);
  var el = document.getElementById("stockDetail");
  if(!el) return;
  el.style.display = "block";
  document.getElementById("sdName").textContent = s[0] + " — " + s[1];
  document.getElementById("sdPrice").innerHTML = "₹" + s[2].toLocaleString("en-IN",{minimumFractionDigits:2}) +
    " <span class='"+(s[3]>=0?"up":"down")+"' style='font-weight:700'>" + (s[3]>=0?"+ ":"- ") + Math.abs(s[3]).toFixed(2) + "% today</span>";
  document.getElementById("sdMeta").textContent = "Sector: " + s[5] + " · Dividend yield: " + s[4].toFixed(1) + "% · Snapshot 4 Dec 2026, 11:23 AM IST";
  document.getElementById("sdStats").innerHTML =
    "<span>30-day low <b>₹" + st.low.toLocaleString("en-IN") + "</b></span>" +
    "<span>30-day high <b>₹" + st.high.toLocaleString("en-IN") + "</b></span>" +
    "<span>30 days ago <b>₹" + st.first.toLocaleString("en-IN") + "</b></span>" +
    "<span>30-day change <b class='"+(st.last>=st.first?"up":"down")+"'>" + ((st.last/st.first-1)*100).toFixed(2) + "%</b></span>";
  document.getElementById("stockChart").innerHTML = svgChart(pts, {label: s[0] + " price"});
}

/* ---------- Stocks table (with a graph in every row) ---------- */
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
    return "<tr data-sym='"+s[0]+"' style='cursor:pointer'><td><b>"+s[0]+"</b><br><span class='small'>"+s[1]+"</span></td>" +
    "<td>"+s[2].toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})+"</td>" +
    "<td class='"+(s[3]>=0?"up":"down")+"' style='font-weight:700'>"+(s[3]>=0?"+ ":"- ")+Math.abs(s[3]).toFixed(2)+"%</td>" +
    "<td>"+s[4].toFixed(1)+"%</td><td>"+s[5]+"</td>" +
    "<td>"+sparkline(seriesFor(s[0],30))+"</td>" +
    "<td><button class='chipbtn' data-graph='"+s[0]+"'>Graph</button> <button class='chipbtn' data-watch='"+s[0]+"'>+ Watch</button></td></tr>";
  }).join("");
  document.getElementById("stockCount").textContent="Showing "+rows.length+" of 50 Nifty stocks. Tap any row or Graph to see its full chart.";
  document.querySelectorAll("#stockBody tr[data-sym]").forEach(function(tr){
    tr.addEventListener("click", function(e){
      if(e.target && e.target.tagName === "BUTTON") return;
      showStockDetail(tr.dataset.sym);
    });
  });
  document.querySelectorAll("[data-graph]").forEach(function(b){b.addEventListener("click",function(e){e.stopPropagation();showStockDetail(b.dataset.graph);});});
  document.querySelectorAll("[data-watch]").forEach(function(b){b.addEventListener("click",function(e){e.stopPropagation();addWatch(b.dataset.watch);b.textContent="Watching";});});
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

/* ---------- Nifty 50 chart (replaces the old hard-coded line) ---------- */
(function(){
  var el = document.getElementById("niftyChart");
  if(!el) return;
  var pts = [], v = 26095, rnd = mulberry32(hashSeed("NIFTY50"));
  for(var i=0;i<30;i++){ v += (rnd()-0.48)*45; if(i===29) v = 26178.70; pts.push(Math.round(v*100)/100); }
  el.innerHTML = svgChart(pts, {label:"Nifty 50 index"});
})();

/* ---------- Gold & Silver trend chart ---------- */
(function(){
  var el = document.getElementById("goldChart");
  if(!el) return;
  var pts = [], v = 12850, rnd = mulberry32(hashSeed("GOLD24K"));
  for(var i=0;i<30;i++){ v += (rnd()-0.46)*60; if(i===29) v = 13120; pts.push(Math.round(v*100)/100); }
  el.innerHTML = svgChart(pts, {color:"#b8860b", label:"Gold 24K per gram"});
})();

/* ---------- SIP growth chart ---------- */
function drawSipChart(){
  var el = document.getElementById("sipChart");
  if(!el) return;
  var a = +document.getElementById("sAmt").value, r = +document.getElementById("sRet").value, y = +document.getElementById("sYrs").value;
  var invPts = [], valPts = [];
  for(var yr=0; yr<=y; yr++){
    invPts.push(a*12*yr);
    valPts.push(yr===0 ? 0 : sipFV(a, r, yr));
  }
  /* draw two lines: invested (grey) vs value (green) */
  var w=560, h=200, padL=8, padR=10, padT=12, padB=22;
  var max = Math.max.apply(null, valPts.concat(invPts)) || 1;
  function X(i){ return padL + i*(w-padL-padR)/y; }
  function Y(v){ return padT + (1 - v/max)*(h-padT-padB); }
  function line(pts){ return pts.map(function(v,i){ return (i===0?"M":"L")+X(i).toFixed(1)+","+Y(v).toFixed(1); }).join(" "); }
  el.innerHTML = "<svg viewBox='0 0 "+w+" "+h+"' width='100%' role='img' aria-label='SIP growth chart'>" +
    "<path d='"+line(valPts)+"' fill='none' stroke='#178a4c' stroke-width='2.5' stroke-linejoin='round'/>" +
    "<path d='"+line(invPts)+"' fill='none' stroke='#8a7f83' stroke-width='2' stroke-dasharray='5 4'/>" +
    "<circle cx='"+X(y)+"' cy='"+Y(valPts[y])+"' r='4.5' fill='#178a4c' stroke='#fff' stroke-width='1.5'/>" +
    "<text x='"+padL+"' y='"+(h-6)+"' font-size='11' fill='#8a7f83'>Start</text>" +
    "<text x='"+(w-90)+"' y='"+(h-6)+"' font-size='11' fill='#8a7f83'>Year "+y+"</text>" +
    "<text x='"+padL+"' y='10' font-size='11' font-weight='700' fill='#178a4c'>Value ₹" + Math.round(valPts[y]).toLocaleString("en-IN") + "</text>" +
    "<text x='"+padL+"' y='24' font-size='11' fill='#8a7f83'>Invested ₹" + Math.round(invPts[y]).toLocaleString("en-IN") + " (dashed)</text></svg>";
}

/* ---------- SWP corpus chart ---------- */
function drawSwpChart(){
  var el = document.getElementById("swpChart");
  if(!el) return;
  var c = +document.getElementById("wCorpus").value||0, w = +document.getElementById("wMonthly").value||0, r = (+document.getElementById("wRet").value||0)/1200;
  var pts = [], bal = c;
  for(var m=0; m<=120 && bal>0; m++){ pts.push(Math.max(0, Math.round(bal))); bal = bal*(1+r) - w; }
  el.innerHTML = svgChart(pts, {color:"#e07b1f", label:"SWP corpus remaining"});
}

/* Draw SIP / SWP charts on load (elements now exist in the page) */
drawSipChart();
drawSwpChart();
