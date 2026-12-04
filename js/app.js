/* app.js — hero, search planner, metal / bond / FD / SIP / SWP calculators. */
/* HERO */
var cur=0,timer=null;
function goSlide(n){
  var slides=document.querySelectorAll(".slide");
  slides.forEach(function(s,i){s.classList.remove("active","prev"); if(i===cur)s.classList.add("prev");});
  cur=n; slides[cur].classList.add("active");
  document.querySelectorAll(".rail button").forEach(function(b){b.classList.toggle("on",+b.dataset.go===cur);});
  clearInterval(timer); timer=setInterval(function(){goSlide((cur+1)%3);},5200);
}
document.querySelectorAll(".rail button").forEach(function(b){b.addEventListener("click",function(){goSlide(+b.dataset.go);});});
timer=setInterval(function(){goSlide((cur+1)%3);},5200);
var hsAmt=document.getElementById("hsAmt"),hsYrs=document.getElementById("hsYrs");
function hsSync(){document.getElementById("hsAmtLbl").textContent=(+hsAmt.value).toLocaleString("en-IN");document.getElementById("hsYrsLbl").textContent=hsYrs.value;}
hsAmt.addEventListener("input",hsSync);hsYrs.addEventListener("input",hsSync);
document.getElementById("heroSearch").addEventListener("submit",function(e){
  e.preventDefault();
  var dest=document.getElementById("hsDest").value;
  if(dest==="#sip"){var s=document.getElementById("sAmt");s.value=hsAmt.value;document.getElementById("sYrs").value=hsYrs.value;sipCalc();}
  showPage(HREF_PAGE[dest]||"home");
});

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
  if(w<=0){out.innerHTML="Enter a monthly withdrawal.";return;}
  if(months>=600)out.innerHTML="At this rate the corpus <b>lasts 50+ years</b> — withdrawals are covered by growth. Balance after 10 years: <b>"+fmt((function(){var b=c;for(var i=0;i<120;i++)b=b*(1+r)-w;return b;})())+"</b>.";
  else out.innerHTML="The corpus lasts about <b>"+Math.floor(months/12)+" years "+(months%12)+" months</b> ("+months+" withdrawals of "+fmt(w)+"). Total withdrawn: <b>"+fmt(w*months)+"</b>.";
}
["wCorpus","wMonthly","wRet"].forEach(function(id){document.getElementById(id).addEventListener("input",swpCalc);}); swpCalc();

/* PAGE ROUTER — Home shows ONLY hero + "Today at a glance" + feature cards.
   A Menu / card / link choice shows ONLY that section (hero hidden too).
   The sticky nav with the ☰ Menu button stays visible on every page. */
var PAGES=["home","stocks","metals","bonds","fd","ipos","nifty","sip","swp","portfolio","watchlist","news","tax"];
var HREF_PAGE={"#top":"home","#overview":"home","#stocks":"stocks","#metals":"metals","#bonds":"bonds","#fd":"fd","#ipos":"ipos","#nifty":"nifty","#sip":"sip","#swp":"swp","#portfolio":"portfolio","#watchlist":"watchlist","#news":"news","#fii":"news","#tax":"tax"};
function showPage(key){
  if(PAGES.indexOf(key)<0)key="home";
  document.querySelectorAll("[data-page]").forEach(function(el){
    el.classList.toggle("page-hidden",el.getAttribute("data-page")!==key);
  });
  /* redraw the charts of the section just shown (they were hidden until now) */
  if(key==="nifty"&&typeof drawNiftyChart==="function")drawNiftyChart();
  if(key==="metals"&&typeof drawGoldChart==="function")drawGoldChart();
  if(key==="sip"&&typeof drawSipChart==="function")drawSipChart();
  if(key==="swp"&&typeof drawSwpChart==="function")drawSwpChart();
  if(typeof window!=="undefined"&&window.scrollTo){try{window.scrollTo(0,0);}catch(_e){}}
}
document.addEventListener("click",function(e){
  var a=e.target&&e.target.closest?e.target.closest('a[href^="#"]'):null;
  if(!a)return;
  var key=HREF_PAGE[a.getAttribute("href")];
  if(!key)return;
  e.preventDefault();
  showPage(key);
});

/* MENU — ☰ button opens the section menu; tap a section to show only it */
(function(){
  var btn=document.getElementById("menuBtn"), panel=document.getElementById("menuPanel");
  if(!btn||!panel)return;
  function closeMenu(){panel.hidden=true;btn.setAttribute("aria-expanded","false");}
  function openMenu(){panel.hidden=false;btn.setAttribute("aria-expanded","true");}
  btn.addEventListener("click",function(e){e.stopPropagation();panel.hidden?openMenu():closeMenu();});
  panel.querySelectorAll("a").forEach(function(a){
    a.addEventListener("click",function(){closeMenu();});
  });
  document.addEventListener("click",function(e){if(!panel.hidden&&!panel.contains(e.target)&&e.target!==btn)closeMenu();});
  document.addEventListener("keydown",function(e){if(e.key==="Escape")closeMenu();});
  showPage("home");
})();
