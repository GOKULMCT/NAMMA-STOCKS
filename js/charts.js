/* charts.js — All Stocks table rendering and screener presets. */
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
    return "<tr><td><b>"+s[0]+"</b><br><span class='small'>"+s[1]+"</span></td><td>"+s[2].toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})+"</td><td class='"+(s[3]>=0?"up":"down")+"' style='font-weight:700'>"+(s[3]>=0?"▲ ":"▼ ")+Math.abs(s[3]).toFixed(2)+"%</td><td>"+s[4].toFixed(1)+"%</td><td>"+s[5]+"</td><td><button class='chipbtn' data-watch='"+s[0]+"'>+ Watch</button></td></tr>";
  }).join("");
  document.getElementById("stockCount").textContent="Showing "+rows.length+" of 50 Nifty stocks.";
  document.querySelectorAll("[data-watch]").forEach(function(b){b.addEventListener("click",function(){addWatch(b.dataset.watch);b.textContent="✓ Watching";});});
}
document.getElementById("stockSearch").addEventListener("input",renderStocks);
document.getElementById("stockSort").addEventListener("change",renderStocks);
document.querySelectorAll("[data-filter]").forEach(function(b){b.addEventListener("click",function(){
  document.querySelectorAll("[data-filter]").forEach(function(x){x.classList.remove("on");});
  b.classList.add("on"); sFilter=b.dataset.filter; renderStocks();
});});
renderStocks();

/* SCREENER */
document.querySelectorAll("[data-screen]").forEach(function(b){b.addEventListener("click",function(){
  var mode=b.dataset.screen,out=document.getElementById("screenOut"),list=[];
  if(mode==="low")list=STOCKS.filter(function(s){return s[2]<500;});
  else if(mode==="gain")list=STOCKS.slice().sort(function(a,b){return b[3]-a[3];}).slice(0,5);
  else if(mode==="div")list=STOCKS.filter(function(s){return s[4]>=3;});
  if(!list.length){out.textContent="Pick a preset to see matching stocks.";return;}
  out.innerHTML=list.map(function(s){return "<span class='pill' style='margin:0 6px 6px 0'>"+s[0]+" · ₹"+s[2].toLocaleString("en-IN")+" · "+(s[3]>=0?"+":"")+s[3].toFixed(2)+"% · Div "+s[4].toFixed(1)+"%</span>";}).join("");
});});
