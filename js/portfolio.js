/* portfolio.js — portfolio holdings, tax summary, watchlist and price alerts.
   Multi-page site: holdings are saved in localStorage so the Tax page can
   read the same holdings added on the Portfolio page. Every block runs
   only when its elements exist on that page. */
function loadHolds(){
  try{var raw=localStorage.getItem("namma-holds"); if(raw)return JSON.parse(raw)||[];}catch(_e){}
  return [];
}
function saveHolds(){ try{localStorage.setItem("namma-holds",JSON.stringify(holds));}catch(_e){} }
var holds=loadHolds();

/* --- tax figures from current holdings (used on portfolio.html + tax.html) --- */
function updateTax(){
  var tStcg=document.getElementById("tStcg"); if(!tStcg)return;
  var inv=0,val=0,st=0,lt=0;
  holds.forEach(function(h){var i2=h.qty*h.buy,v=h.qty*h.price,g=v-i2;inv+=i2;val+=v;if(h.years>1)lt+=Math.max(g,0);else st+=Math.max(g,0);});
  var stTax=st*0.20, ltTax=Math.max(lt-125000,0)*0.125;
  document.getElementById("tStcg").textContent=fmt(st); document.getElementById("tStcgTax").textContent=fmt(stTax);
  document.getElementById("tLtcg").textContent=fmt(lt); document.getElementById("tLtcgTax").textContent=fmt(ltTax);
  document.getElementById("tTotal").textContent=fmt(stTax+ltTax);
}

/* PORTFOLIO + TAX (portfolio.html form, tax figures on portfolio.html/tax.html) */
(function(){
  var hSym=document.getElementById("hSym");
  if(hSym){
    hSym.innerHTML=ALL.map(function(s){return "<option value='"+s[0]+"'>"+s[0]+" — "+s[1]+"</option>";}).join("");
    hSym.value="IOC";
    hSym.addEventListener("change",function(){document.getElementById("hBuy").value=priceOf(hSym.value);});
    document.getElementById("holdForm").addEventListener("submit",function(e){
      e.preventDefault();
      var sym=hSym.value;
      holds.push({sym:sym,qty:+document.getElementById("hQty").value||0,buy:+document.getElementById("hBuy").value||0,years:+document.getElementById("hYears").value||0,price:priceOf(sym)});
      saveHolds(); renderHolds();
    });
  }
  renderHolds();
})();
function renderHolds(){
  var tb=document.getElementById("holdBody");
  if(tb){
    if(!holds.length){tb.innerHTML="<tr><td colspan='6' class='small' style='text-align:left'>No holdings yet — try adding your IOCL shares above (snapshot price ₹143.47).</td></tr>";}
    else tb.innerHTML=holds.map(function(h,i){
      var inv=h.qty*h.buy,val=h.qty*h.price,g=val-inv;
      return "<tr><td><b>"+h.sym+"</b></td><td>"+h.qty+"</td><td>"+fmt(inv)+"</td><td>"+fmt(val)+"</td><td class='"+(g>=0?"up":"down")+"' style='font-weight:700'>"+(g>=0?"+":"−")+fmt(Math.abs(g)).slice(0)+" ("+(inv?((g/inv)*100).toFixed(1):0)+"%)</td><td><button class='chipbtn' data-del='"+i+"'>Remove</button></td></tr>";
    }).join("");
    document.querySelectorAll("[data-del]").forEach(function(b){b.addEventListener("click",function(){holds.splice(+b.dataset.del,1);saveHolds();renderHolds();});});
    var inv=0,val=0;
    holds.forEach(function(h){inv+=h.qty*h.buy;val+=h.qty*h.price;});
    document.getElementById("pInv").textContent=fmt(inv);
    document.getElementById("pVal").textContent=fmt(val);
    var pg=document.getElementById("pGain"); pg.textContent=(val-inv>=0?"+":"−")+fmt(Math.abs(val-inv)); pg.className="big "+(val-inv>=0?"up":"down");
  }
  updateTax();
}

/* WATCHLIST + ALERTS (watchlist.html only) */
var watch=["IOC","RELIANCE","HCLTECH","COALINDIA"];
function renderWatch(){
  var body=document.getElementById("watchBody"); if(!body)return;
  body.innerHTML=watch.map(function(sym){
    var s=null; for(var i=0;i<ALL.length;i++)if(ALL[i][0]===sym)s=ALL[i];
    return "<tr><td><b>"+s[0]+"</b><br><span class='small'>"+s[1]+"</span></td><td>"+s[2].toLocaleString("en-IN",{minimumFractionDigits:2})+"</td><td class='"+(s[3]>=0?"up":"down")+"' style='font-weight:700'>"+(s[3]>=0?"▲ ":"▼ ")+Math.abs(s[3]).toFixed(2)+"%</td><td><input type='number' step='0.05' placeholder='Set target' data-target='"+sym+"' style='width:120px'></td><td data-status='"+sym+"' class='small'>No target set</td></tr>";
  }).join("");
  document.querySelectorAll("[data-target]").forEach(function(inp){inp.addEventListener("input",function(){
    var sym=inp.dataset.target,t=+inp.value,p=priceOf(sym),cell=document.querySelector("[data-status='"+sym+"']");
    if(!t){cell.textContent="No target set";return;}
    if(p>=t){cell.innerHTML="<b class='up'>● At / above target</b> — snapshot ₹"+p.toLocaleString("en-IN")+" vs your ₹"+t.toLocaleString("en-IN");}
    else{cell.innerHTML="<b class='down'>● Below target</b> — "+(((t-p)/t)*100).toFixed(1)+"% away";}
  });});
}
function addWatch(sym){
  if(watch.indexOf(sym)<0){watch.push(sym);renderWatch();}
  if(document.getElementById("watchBody")){document.getElementById("watchlist").scrollIntoView({behavior:"smooth"});}
  else{window.location.href="watchlist.html";}
}
renderWatch();
