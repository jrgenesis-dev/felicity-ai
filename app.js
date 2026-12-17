const $=id=>document.getElementById(id),J="felicity_journal_v2",W="felicity_watch_v2";
let last=null,scanTimer=null,busy=false;
const CATALOG={
 "Stocks":["AAPL","MSFT","NVDA","AMZN","GOOGL","META","TSLA","BRK.B","AVGO","JPM","V","WMT","LLY","ORCL","NFLX","AMD","COST","KO","PEP","DIS","INTC","ADBE","CRM","BA","NKE","XOM","PLTR","SHOP","T","PFE"],
 "Forex":["EUR/USD","GBP/USD","USD/JPY","USD/CHF","AUD/USD","USD/CAD","NZD/USD","EUR/GBP","EUR/JPY","GBP/JPY","EUR/CHF","AUD/JPY","GBP/CHF","USD/ZAR","USD/SGD","USD/CNH","EUR/AUD","GBP/AUD","AUD/CAD","NZD/JPY"],
 "Crypto":["BTC/USDT","ETH/USDT","BNB/USDT","SOL/USDT","XRP/USDT","ADA/USDT","DOGE/USDT","AVAX/USDT","TRX/USDT","LINK/USDT","DOT/USDT","LTC/USDT","BCH/USDT","TON/USDT","SHIB/USDT","SUI/USDT","NEAR/USDT","APT/USDT","ETC/USDT","XLM/USDT"],
 "Indices":["NDX","SPX","DJI","RUT","FTSE","GDAXI","FCHI","STOXX50E","N225","HSI"],
 "Pocket Option OTC":["EUR/USD OTC","GBP/USD OTC","USD/JPY OTC","AUD/USD OTC","USD/CAD OTC","NZD/USD OTC","EUR/GBP OTC","EUR/JPY OTC","GBP/JPY OTC","USD/CHF OTC","Gold OTC","Silver OTC","Bitcoin OTC","Ethereum OTC","Apple OTC","Tesla OTC","Microsoft OTC","Amazon OTC","NVIDIA OTC","US 100 OTC","US 500 OTC"]
};
const TF={"M1":"1min","M5":"5min","M15":"15min","M30":"30min","H1":"1h","H4":"4h","1D":"1day","1W":"1week","1M":"1month"};
const MIN={"M1":1,"M5":5,"M15":15,"M30":30,"H1":60,"H4":240,"1D":1440,"1W":10080,"1M":43200};
function fillAssets(){const m=$("market").value,s=$("asset"),old=s.value;s.innerHTML='<option value="">Choose a symbol</option>';(CATALOG[m]||[]).forEach(v=>{let o=document.createElement("option");o.value=v;o.textContent=v;s.append(o)});if([...s.options].some(o=>o.value===old))s.value=old;showMarketNote()}
function showMarketNote(){const m=$("market").value;$("marketNote").textContent=m==="Pocket Option OTC"?"OTC prices are proprietary. Felicity needs an authorized Pocket Option data connection; it will not substitute public-market prices.":m==="Crypto"?"Live crypto candles: Binance public spot feed. Other market types use your secure Twelve Data connection.":"Live candles: Twelve Data. Availability depends on the symbol and your account's market permissions."}
$("market").addEventListener("change",fillAssets);fillAssets();
const rows=()=>JSON.parse(localStorage.getItem(J)||"[]"),watch=()=>JSON.parse(localStorage.getItem(W)||"[]");
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.page").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active")});
function ema(a,p){let k=2/(p+1),v=a[0];for(let i=1;i<a.length;i++)v=a[i]*k+v*(1-k);return v}
function emaTrail(a,p){let k=2/(p+1),v=a[0],o=[v];for(let i=1;i<a.length;i++){v=a[i]*k+v*(1-k);o.push(v)}return o}
function rsi(a,p=14){let g=0,l=0;for(let i=1;i<=p;i++){let d=a[i]-a[i-1];if(d>0)g+=d;else l-=d}let ag=g/p,al=l/p;for(let i=p+1;i<a.length;i++){let d=a[i]-a[i-1];ag=(ag*(p-1)+Math.max(d,0))/p;al=(al*(p-1)+Math.max(-d,0))/p}return al===0?100:100-100/(1+ag/al)}
function macd(a){const f=emaTrail(a,12),s=emaTrail(a,26),line=f.map((v,i)=>v-s[i]),sig=emaTrail(line.slice(-40),9);return {line:line.at(-1),signal:sig.at(-1),prev:line.at(-2)}}
function atr(c,p=14){let t=[];for(let i=1;i<c.length;i++)t.push(Math.max(c[i].high-c[i].low,Math.abs(c[i].high-c[i-1].close),Math.abs(c[i].low-c[i-1].close)));return t.slice(-p).reduce((a,b)=>a+b,0)/Math.min(p,t.length)}
function duration(tf){let n=MIN[tf]||5,fmt=m=>m<60?m+" min":m<1440?(m/60)+" hr":m<10080?(m/1440)+" day":m<43200?(m/10080)+" week":(m/43200)+" month";return fmt(n)+"–"+fmt(n*2)+" (1–2 candles)"}
function analyzeCandles(c,asset,market,tf,source){
 if(c.length<40)throw Error("Not enough historical candles for a reliable analysis.");
 const cl=c.map(x=>x.close),lastC=c.at(-1),prev=c.at(-2),e9=emaTrail(cl,9),e21=emaTrail(cl,21),e50=emaTrail(cl,50),rv=rsi(cl),m=macd(cl),a=atr(c),gap=(e9.at(-1)-e21.at(-1))/lastC.close*100;
 const up=e9.at(-1)>e21.at(-1)&&e21.at(-1)>e50.at(-1)&&e21.at(-1)>e21.at(-4),dn=e9.at(-1)<e21.at(-1)&&e21.at(-1)<e50.at(-1)&&e21.at(-1)<e21.at(-4);
 const macUp=m.line>m.signal&&m.line>m.prev,macDn=m.line<m.signal&&m.line<m.prev;
 const candleUp=lastC.close>lastC.open&&lastC.close>prev.high,candleDn=lastC.close<lastC.open&&lastC.close<prev.low;
 const nearHigh=Math.max(...c.slice(-21,-1).map(x=>x.high)),nearLow=Math.min(...c.slice(-21,-1).map(x=>x.low));
 const breakoutUp=lastC.close>nearHigh,breakoutDn=lastC.close<nearLow;
 let buy=0,sell=0,why=[];
 if(up){buy+=25;why.push("EMA 9/21/50 bullish alignment; EMA 21 rising")}
 if(dn){sell+=25;why.push("EMA 9/21/50 bearish alignment; EMA 21 falling")}
 if(macUp){buy+=20;why.push("MACD bullish momentum")}
 if(macDn){sell+=20;why.push("MACD bearish momentum")}
 if(rv>=52&&rv<=68){buy+=15;why.push("RSI supports bullish momentum")}
 if(rv>=32&&rv<=48){sell+=15;why.push("RSI supports bearish momentum")}
 if(candleUp){buy+=15;why.push("Bullish candle confirmation")}
 if(candleDn){sell+=15;why.push("Bearish candle confirmation")}
 if(breakoutUp){buy+=20;why.push("Close broke above recent 20-candle high")}
 if(breakoutDn){sell+=20;why.push("Close broke below recent 20-candle low")}
 if(rv>72||rv<28)why.push("RSI is stretched; avoid chasing");
 const side=buy>=70&&buy-sell>=20&&rv<72?"BUY":sell>=70&&sell-buy>=20&&rv>28?"SELL":"WAIT";
 const score=side==="BUY"?Math.min(95,buy):side==="SELL"?Math.min(95,sell):Math.min(69,Math.max(buy,sell));
 const trend=up?"BULLISH":dn?"BEARISH":"SIDEWAYS / MIXED";
 if(side==="WAIT")why.unshift("Conditions do not meet Felicity's confirmation threshold.");
 const time=new Date(lastC.time).toLocaleString();
 return {asset,market,tf,side,score,trend,rv,m,a,gap,price:lastC.close,time,source,duration:side==="WAIT"?"No trade — wait for confirmation.":duration(tf),why};
}
async function fetchCandles(){const market=$("market").value,asset=$("asset").value,tf=$("tf").value;if(!asset)throw Error("Choose a symbol.");if(!tf)throw Error("Choose a timeframe.");if(market==="Pocket Option OTC")throw Error("OTC live data is not connected. Felicity will not use a public feed as a substitute for Pocket Option OTC prices.");let url="/api/candles?market="+encodeURIComponent(market)+"&symbol="+encodeURIComponent(asset)+"&interval="+encodeURIComponent(TF[tf]);let res=await fetch(url,{cache:"no-store"}),data=await res.json();if(!res.ok)throw Error(data.error||"Market data request failed.");return {candles:data.candles,source:data.source}}
function showStatus(t,bad=false){$("liveStatus").textContent=t;$("liveStatus").classList.toggle("error",bad)}
function renderSignal(r){last={...r,id:Date.now(),timeSaved:new Date().toISOString(),outcome:"Pending"};const el=$("liveResult");el.className="result "+r.side.toLowerCase();el.innerHTML='<small>FELICITY AUTOMATED ANALYSIS</small><h3>'+r.side+'</h3><div class="signal-grid"><div><small>TREND</small><b>'+r.trend+'</b></div><div><small>ALIGNMENT</small><b>'+r.score+'/100</b></div><div><small>RSI (14)</small><b>'+r.rv.toFixed(1)+'</b></div><div><small>MACD</small><b>'+(r.m.line>r.m.signal?"BULLISH":"BEARISH")+'</b></div><div><small>EMA GAP</small><b>'+r.gap.toFixed(3)+'%</b></div><div><small>LAST PRICE</small><b>'+r.price+'</b></div></div><p><b>Suggested duration:</b> '+r.duration+'</p><p><b>Why:</b> '+r.why.join("; ")+'</p><small>'+r.source+' · Last closed candle: '+r.time+'</small>';$("save").disabled=false}
async function scanNow(){if(busy)return;busy=true;showStatus("Fetching closed market candles and calculating indicators…");try{const {candles,source}=await fetchCandles(),r=analyzeCandles(candles,$("asset").value,$("market").value,$("tf").value,source);renderSignal(r);showStatus("LIVE DATA · Updated "+new Date().toLocaleTimeString())}catch(e){$("liveResult").className="result";$("liveResult").innerHTML="<small>SCAN STATUS</small><h3>NO VERIFIED SIGNAL</h3><p>"+e.message+"</p>";showStatus(e.message,true)}finally{busy=false}}
$("scan").onclick=scanNow;$("liveScanNow").onclick=scanNow;
$("liveStart").onclick=()=>{if(scanTimer)clearInterval(scanTimer);scanNow();scanTimer=setInterval(scanNow,60000);showStatus("AUTO SCAN ACTIVE · refreshing every 60 seconds")};
$("liveStop").onclick=()=>{if(scanTimer)clearInterval(scanTimer);scanTimer=null;showStatus("Automatic scanning stopped.")};
$("save").onclick=()=>{if(!last)return;const a=rows();a.unshift(last);localStorage.setItem(J,JSON.stringify(a));$("save").disabled=true;render()};
function render(){const a=rows(),w=a.filter(x=>x.outcome==="Win").length,l=a.filter(x=>x.outcome==="Loss").length;$("total").textContent=a.length;$("wins").textContent=w;$("losses").textContent=l;$("rate").textContent=w+l?(w/(w+l)*100).toFixed(1)+"%":"--";$("history").innerHTML=a.length?a.map(x=>'<article><span>'+x.asset+' · '+x.market+'<br>'+x.side+' · '+x.score+'/100 · '+(x.tf||"")+'</span><span>'+(x.outcome==="Pending"?'<button data-id="'+x.id+'" data-out="Win">WIN</button> <button data-id="'+x.id+'" data-out="Loss">LOSS</button>':x.outcome)+'</span></article>').join(""):"No saved signals.";document.querySelectorAll("[data-out]").forEach(b=>b.onclick=()=>{let z=rows(),r=z.find(x=>x.id==b.dataset.id);if(r)r.outcome=b.dataset.out;localStorage.setItem(J,JSON.stringify(z));render()});renderWatch()}
function renderWatch(){$("watchRows").innerHTML=watch().map((x,i)=>'<div class="watchrow"><b>'+x+'</b><button data-remove="'+i+'">REMOVE</button></div>').join("")||'<p class="muted">No symbols saved.</p>';document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{let a=watch();a.splice(+b.dataset.remove,1);localStorage.setItem(W,JSON.stringify(a));renderWatch()})}
$("addWatch").onclick=()=>{let x=$("watchInput").value.trim().toUpperCase();if(!x)return;let a=watch();if(!a.includes(x))a.push(x);localStorage.setItem(W,JSON.stringify(a));$("watchInput").value="";renderWatch()};
$("export").onclick=()=>{let a=rows();if(!a.length)return alert("No records");let keys=["timeSaved","asset","market","tf","side","score","trend","rv","duration","outcome"],csv=[keys.join(","),...a.map(x=>keys.map(k=>'"'+String(x[k]??"").replace(/"/g,'""')+'"').join(","))].join("\n"),u=URL.createObjectURL(new Blob([csv],{type:"text/csv"})),el=document.createElement("a");el.href=u;el.download="felicity_journal.csv";el.click();URL.revokeObjectURL(u)};
if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});render();
