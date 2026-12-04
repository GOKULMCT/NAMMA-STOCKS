/* app.js — hero, search planner, metal / bond / FD / SIP / SWP calculators. */
/* MENU — Home first, one section at a time */
var PAGES=["home","stocks","metals","bonds","fd","ipos","nifty","sip","swp","portfolio","watchlist","news","tax"];
function showPage(page){
  if(PAGES.indexOf(page)<0) page="home";
  document.querySelectorAll("[data-page]").forEach(function(el){
    el.style.display = (el.dataset.page===page) ? "" : "none";
  });
  document.querySelectorAll("nav.top [data-page]").forEach(function(b){
    b.classList.toggle("on", b.dataset.page===page);
  });
  window.scrollTo(0,0);
}
document.querySelectorAll("nav.top [data-page]").forEach(function(b){
  b.addEventListener("click", function(){ showPage(b.dataset.page); });
});
/* Every in-page link opens its section instead of scrolling a long page */
document.querySelectorAll('a[href^="#"]').forEach(function(a){
  a.addEventListener("click", function(e){
    var id=a.getAttribute("href").slice(1);
    if(id==="top"){ e.preventDefault(); window.scrollTo(0,0); return; }
    if(id==="overview"){ e.preventDefault(); showPage("home"); return; }
    if(PAGES.indexOf(id)>=0){ e.preventDefault(); showPage(id); }
  });
});
var hsAmt=document.getElementById("hsAmt"),hsYrs=document.getElementById("hsYrs");
function hsSync(){document.getElementById("hsAmtLbl").textContent=(+hsAmt.value).toLocaleString("en-IN");document.getElementById("hsYrsLbl").textContent=hsYrs.value;}
hsAmt.addEventListener("input",hsSync);hsYrs.addEventListener("input",hsSync);
document.getElementById("heroSearch").addEventListener("submit",function(e){
  e.preventDefault();
  var dest=document.getElementById("hsDest").value;
  if(dest==="#sip"){var s=document.getElementById("sAmt");s.value=hsAmt.value;document.getElementById("sYrs").value=hsYrs.value;sipCalc();}
  showPage(dest.slice(1));
});
showPage("home");

/* METALS CALC */
function metalCalc(){var r=+document.getElementById("mType").value,g=+document.getElementById("mGrams").value||0;
  document.getElementById("mOut").textContent=fmt(r*g);}
document.getElementById("mType").addEventListener("change",metalCalc);
document.getElementById("mGrams").addEventListener("input",metalCalc); metalCalc();

/* BOND + FD CALC */
function bondCalc(){var a=+document.getElementById("bAmt").value||0,y=+document.getElementById("bYield").value||0,n=+document.getElementById("bYrs").value||0;
  var i=a*y/100*n; document.getElementById("bInt").textContent=fmt(i); document.getElementById("bMat").textContent=fmt(a+i);}
["bAmt","bYield","bYrs"].forEach(function(id){document.getElementById(id).addEventListener("input",bondCalc);}); bondCalc();
function fdCalc(){var a=+document.getElementById("fAmt").value||0,r=+document.getElementById("fRate").value||0,n=+document.getElementById("fYrs").value||0;
  var m=a*Math.pow(1+r/400,4*n); document.getElementById("fInt").textContent=fmt(m-a); document.getElementById("fMat").textContent=fmt(m);}
["fAmt","fRate","fYrs"].forEach(function(id){document.getElementById(id).addEventListener("input",fdCalc);}); fdCalc();

/* SIP */
function sipFV(pmt,ret,yrs){var r=ret/1200,n=yrs*12;return pmt*((Math.pow(1+r,n)-1)/r)*(1+r);}
function sipCalc(){
  var a=+document.getElementById("sAmt").value,r=+document.getElementById("sRet").value,y=+document.getElementById("sYrs").value;
  document.getElementById("sAmtLbl").textContent="₹"+a.toLocaleString("en-IN");
  document.getElementById("sRetLbl").textContent=r+"%"; document.getElementById("sYrsLbl").textContent=y;
  var inv=a*12*y,fv=sipFV(a,r,y);
  document.getElementById("sInv").textContent=fmt(inv);
  document.getElementById("sGain").textContent=fmt(fv-inv);
  document.getElementById("sFv").textContent=fmt(fv);
  if(typeof drawSipChart==="function") drawSipChart();
  var tr="";
  [5,10,15,20,25,30].forEach(function(m){tr+="<tr><td><b>"+m+" years</b></td><td>"+fmt(1000*12*m)+"</td><td>"+fmt(sipFV(1000,12,m))+"</td></tr>";});
  document.getElementById("sipTrack").innerHTML=tr;
}
["sAmt","sRet","sYrs"].forEach(function(id){document.getElementById(id).addEventListener("input",sipCalc);}); sipCalc();

/* SWP */
function swpCalc(){
  var c=+document.getElementById("wCorpus").value||0,w=+document.getElementById("wMonthly").value||0,r=(+document.getElementById("wRet").value||0)/1200;
  var bal=c,months=0;
  while(bal>0&&months<600){bal=bal*(1+r)-w;months++;}
  var out=document.getElementById("wOut");
  if(typeof drawSwpChart==="function") drawSwpChart();
  if(w<=0){out.innerHTML="Enter a monthly withdrawal.";return;}
  if(months>=600)out.innerHTML="At this rate the corpus <b>lasts 50+ years</b> — withdrawals are covered by growth. Balance after 10 years: <b>"+fmt((function(){var b=c;for(var i=0;i<120;i++)b=b*(1+r)-w;return b;})())+"</b>.";
  else out.innerHTML="The corpus lasts about <b>"+Math.floor(months/12)+" years "+(months%12)+" months</b> ("+months+" withdrawals of "+fmt(w)+"). Total withdrawn: <b>"+fmt(w*months)+"</b>.";
}
["wCorpus","wMonthly","wRet"].forEach(function(id){document.getElementById(id).addEventListener("input",swpCalc);}); swpCalc();
