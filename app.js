const $=id=>document.getElementById(id),J="felicity12_journal",W="felicity12_watch";let last=null,imgurl=null;
const CATALOG={"Stocks":["AAPL — Apple","MSFT — Microsoft","NVDA — NVIDIA","AMZN — Amazon","GOOGL — Alphabet","META — Meta Platforms","TSLA — Tesla","BRK.B — Berkshire Hathaway","AVGO — Broadcom","JPM — JPMorgan Chase","V — Visa","WMT — Walmart","LLY — Eli Lilly","ORCL — Oracle","NFLX — Netflix","AMD — AMD","COST — Costco","KO — Coca-Cola","PEP — PepsiCo","DIS — Disney","INTC — Intel","ADBE — Adobe","CRM — Salesforce","BA — Boeing","NKE — Nike","XOM — Exxon Mobil","PLTR — Palantir","SHOP — Shopify","T — AT&T","PFE — Pfizer"],"Forex":["EUR/USD","GBP/USD","USD/JPY","USD/CHF","AUD/USD","USD/CAD","NZD/USD","EUR/GBP","EUR/JPY","GBP/JPY","EUR/CHF","AUD/JPY","GBP/CHF","USD/ZAR","USD/SGD","USD/CNH","EUR/AUD","GBP/AUD","AUD/CAD","NZD/JPY"],"Crypto":["BTC/USDT — Bitcoin","ETH/USDT — Ethereum","BNB/USDT — BNB","SOL/USDT — Solana","XRP/USDT — XRP","ADA/USDT — Cardano","DOGE/USDT — Dogecoin","AVAX/USDT — Avalanche","TRX/USDT — TRON","LINK/USDT — Chainlink","DOT/USDT — Polkadot","LTC/USDT — Litecoin","BCH/USDT — Bitcoin Cash","TON/USDT — Toncoin","SHIB/USDT — Shiba Inu","SUI/USDT — Sui","NEAR/USDT — NEAR","APT/USDT — Aptos","ETC/USDT — Ethereum Classic","XLM/USDT — Stellar"],"Indices":["US30 — Dow Jones","US500 — S&P 500","NAS100 — Nasdaq 100","US2000 — Russell 2000","UK100 — FTSE 100","GER40 — DAX 40","FRA40 — CAC 40","EU50 — Euro Stoxx 50","JP225 — Nikkei 225","AUS200 — ASX 200","HK50 — Hang Seng","CHINA50 — China A50"],"Pocket Option OTC":["EUR/USD OTC","GBP/USD OTC","USD/JPY OTC","AUD/USD OTC","USD/CAD OTC","NZD/USD OTC","EUR/GBP OTC","EUR/JPY OTC","GBP/JPY OTC","USD/CHF OTC","Gold OTC","Silver OTC","Bitcoin OTC","Ethereum OTC","Apple OTC","Tesla OTC","Microsoft OTC","Amazon OTC","NVIDIA OTC","US 100 OTC","US 500 OTC"]};
function fillAssets(){const market=$("market").value,sel=$("asset"),old=sel.value;sel.innerHTML='<option value="">Choose an instrument</option>';(CATALOG[market]||[]).forEach(label=>{const o=document.createElement("option");o.value=label.split(" — ")[0];o.textContent=label;sel.appendChild(o)});if([...sel.options].some(o=>o.value===old))sel.value=old;}
$("market").addEventListener("change",fillAssets);fillAssets();
const rows=()=>JSON.parse(localStorage.getItem(J)||"[]"),saveRows=x=>{localStorage.setItem(J,JSON.stringify(x));render()};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.page").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active")});
$("shot").onchange=e=>{let f=e.target.files[0];if(!f)return;if(imgurl)URL.revokeObjectURL(imgurl);imgurl=URL.createObjectURL(f);let im=new Image();im.src=imgurl;im.alt="Chart screenshot";$("preview").replaceChildren(im)};

const TF_MINUTES={"M1":1,"M5":5,"M15":15,"M30":30,"H1":60,"H4":240,"1D":1440,"1W":10080,"1M":43200};
function durationAdvice(tf,signal){if(signal==="WAIT")return "No trade — wait for a confirmed setup.";const n=TF_MINUTES[tf]||5;const fmt=m=>m<60?m+" min":m<1440?(m/60)+" hr":m<10080?(m/1440)+" day":m<43200?(m/10080)+" week":(m/43200)+" month";return fmt(n)+"–"+fmt(n*2)+" (about 1–2 candles on "+tf+"). Treat this as a starting estimate, not a guaranteed expiry."}

function analyze(){let v=id=>$(id).value,asset=v("asset");if(!asset)return alert("Choose a trading instrument from the list.");if(!v("tf"))return alert("Choose the timeframe you want Felicity to analyse.");let bull=0,bear=0,why=[];function add(d,n,t){if(d==="b")bull+=n;else bear+=n;why.push(t)}
if(v("trend")==="up")add("b",2,"Bullish market structure");else if(v("trend")==="down")add("s",2,"Bearish market structure");else why.push("Range or unclear structure");
if(v("ema")==="bull")add("b",2,"EMA alignment bullish");else if(v("ema")==="bear")add("s",2,"EMA alignment bearish");
if(v("rsi")==="bull")add("b",1,"RSI supports bullish momentum");else if(v("rsi")==="bear")add("s",1,"RSI supports bearish momentum");else if(["hot","cold"].includes(v("rsi")))why.push("RSI extreme: avoid chasing");
if(v("macd")==="bull")add("b",1,"MACD bullish");else if(v("macd")==="bear")add("s",1,"MACD bearish");
if(v("area")==="support")add("b",1,"Support rejection selected");else if(v("area")==="resistance")add("s",1,"Resistance rejection selected");else why.push("Price location needs confirmation");
let d=Math.abs(bull-bear),dir=d>=4&&bull+bear>=6?(bull>bear?"BUY":"SELL"):"WAIT",score=Math.min(95,50+d*6);
if(v("trend")==="range"||v("trend")==="unclear"){dir="WAIT";score=Math.min(score,55)}
if(v("risk")!=="clear"){dir="WAIT";score=Math.min(score,50);why.push("News, volatility or unchecked risk blocks directional output")}
if((v("rsi")==="hot"&&dir==="BUY")||(v("rsi")==="cold"&&dir==="SELL")){dir="WAIT";score=Math.min(score,55);why.push("RSI stretched against proposed entry")}
if(dir==="WAIT")score=Math.min(score,59);
if(v("market")==="Stocks"&&v("horizon")!=="short")why.push("Long-term stock decisions require fundamentals, valuation, earnings and news; not available in this screenshot-only build.");
if(v("market")==="Pocket Option OTC")why.push("Use Pocket Option's own chart for OTC prices; external feeds are not equivalent.");
const duration=durationAdvice(v("tf"),dir);last={id:Date.now(),time:new Date().toISOString(),asset,market:v("market"),horizon:v("horizon"),tf:v("tf"),dir,score,duration,outcome:"Pending"};
$("result").className="result "+dir.toLowerCase();$("result").innerHTML=`<small>FELICITY ASSESSMENT</small><h3>${dir}</h3><p>${asset} · ${last.market} · ${last.horizon} · ${last.tf}<br>Alignment score ${score}/100 — not a win probability.</p><p><b>Suggested trade duration:</b> ${duration}</p>`;$("why").innerHTML=why.map(x=>"<li>"+x+"</li>").join("")||"<li>Insufficient confirmations.</li>";$("save").disabled=false}
$("scan").onclick=analyze;$("save").onclick=()=>{if(last){saveRows([last,...rows()]);$("save").disabled=true}};
function render(){let a=rows(),w=a.filter(x=>x.outcome==="Win").length,l=a.filter(x=>x.outcome==="Loss").length;$("total").textContent=a.length;$("wins").textContent=w;$("losses").textContent=l;$("rate").textContent=w+l?(w/(w+l)*100).toFixed(1)+"%":"--";$("history").innerHTML=a.length?a.map(x=>`<article><span>${x.asset} · ${x.market}<br>${x.dir} · ${x.score}/100 · ${new Date(x.time).toLocaleDateString()}</span><span>${x.outcome==="Pending"?'<button data-id="'+x.id+'" data-out="Win">WIN</button> <button data-id="'+x.id+'" data-out="Loss">LOSS</button>':' '+x.outcome}</span></article>`).join(""):"No saved signals.";document.querySelectorAll("[data-out]").forEach(b=>b.onclick=()=>{let all=rows(),r=all.find(x=>x.id==b.dataset.id);if(r)r.outcome=b.dataset.out;saveRows(all)});renderWatch()}
function watch(){return JSON.parse(localStorage.getItem(W)||"[]")}function renderWatch(){$("watchRows").innerHTML=watch().map((x,i)=>`<div class="watchrow"><b>${x}</b><button data-remove="${i}">REMOVE</button></div>`).join("")||'<p class="muted">No symbols saved.</p>';document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{let a=watch();a.splice(+b.dataset.remove,1);localStorage.setItem(W,JSON.stringify(a));renderWatch()})}
$("addWatch").onclick=()=>{let x=$("watchInput").value.trim().toUpperCase();if(!x)return;let a=watch();if(!a.includes(x))a.push(x);localStorage.setItem(W,JSON.stringify(a));$("watchInput").value="";renderWatch()};
$("export").onclick=()=>{let a=rows();if(!a.length)return alert("No records");let keys=["time","asset","market","horizon","tf","dir","score","duration","outcome"],csv=[keys.join(","),...a.map(x=>keys.map(k=>'"'+String(x[k]??"").replace(/"/g,'""')+'"').join(","))].join("\n"),u=URL.createObjectURL(new Blob([csv],{type:"text/csv"})),el=document.createElement("a");el.href=u;el.download="felicity_journal.csv";el.click();URL.revokeObjectURL(u)};


// FELICITY LIVE CRYPTO SCANNER — public Binance candles, read-only.
let liveTimer=null, liveBusy=false;
const BINANCE_INTERVALS={"M1":"1m","M5":"5m","M15":"15m","M30":"30m","H1":"1h","H4":"4h","1D":"1d","1W":"1w","1M":"1M"};
const emaSeries=(values,period)=>{const k=2/(period+1);let out=values[0];for(let i=1;i<values.length;i++)out=values[i]*k+out*(1-k);return out};
const rsiValue=values=>{let gains=0,losses=0;for(let i=values.length-15;i<values.length-1;i++){const d=values[i+1]-values[i];if(d>0)gains+=d;else losses-=d}const ag=gains/14,al=losses/14;return al===0?100:100-(100/(1+ag/al))};
async function liveCryptoScan(){
 if(liveBusy)return;const market=$("market").value,asset=$("asset").value,tf=$("tf").value;
 if(market!=="Crypto"){setLive("Select Crypto as the market to use this live feed.",true);return}
 if(!asset||!BINANCE_INTERVALS[tf]){setLive("Choose a crypto pair and timeframe first.",true);return}
 const symbol=asset.replace("/","").toUpperCase();
 liveBusy=true;setLive("Connecting to live Binance market candles…");
 try{
  const url="https://data-api.binance.vision/api/v3/klines?symbol="+encodeURIComponent(symbol)+"&interval="+encodeURIComponent(BINANCE_INTERVALS[tf])+"&limit=80";
  const response=await fetch(url,{cache:"no-store"});if(!response.ok)throw new Error("Market feed returned HTTP "+response.status);
  const candles=await response.json();if(!Array.isArray(candles)||candles.length<30)throw new Error("Not enough candle history for this pair.");
  // Ignore the currently forming candle so calculations use closed candles only.
  const closed=candles.slice(0,-1),closes=closed.map(c=>Number(c[4]));
  const fast=emaSeries(closes.slice(-30),9),slow=emaSeries(closes.slice(-60),21),prevFast=emaSeries(closes.slice(-31,-1),9),prevSlow=emaSeries(closes.slice(-61,-1),21);
  const rsi=rsiValue(closes),price=closes[closes.length-1],change=(price/closes[closes.length-2]-1)*100;
  const gap=(fast-slow)/slow*100, rising=fast>prevFast&&slow>=prevSlow, falling=fast<prevFast&&slow<=prevSlow;
  let trend="SIDEWAYS",signal="WAIT",reason="Moving averages are not sufficiently aligned.";
  if(fast>slow&&rising&&gap>0.025&&rsi>50&&rsi<72){trend="BULLISH";signal="BUY BIAS";reason="EMA 9 above EMA 21; both averages rising and RSI confirms positive momentum."}
  else if(fast<slow&&falling&&gap< -0.025&&rsi<50&&rsi>28){trend="BEARISH";signal="SELL BIAS";reason="EMA 9 below EMA 21; both averages falling and RSI confirms negative momentum."}
  else if(rsi>=72||rsi<=28)reason="Momentum is stretched; scanner avoids chasing an overbought/oversold move.";
  const stamp=new Date(Number(closed[closed.length-1][6])).toLocaleString(),duration=durationAdvice(tf,signal==="WAIT"?"WAIT":signal);
  $("liveResult").innerHTML='<div class="live-top"><b>'+symbol+' · '+tf+'</b><span>'+trend+'</span></div><h3>'+signal+'</h3><p>Last closed price: '+price+' USDT</p><p>RSI(14): '+rsi.toFixed(1)+' · EMA gap: '+gap.toFixed(3)+'% · Last candle change: '+change.toFixed(3)+'%</p><p>'+reason+'</p><p><b>Suggested trade duration:</b> '+duration+'</p><small>Last closed candle: '+stamp+' · Binance public spot feed</small>';
  setLive("LIVE · Updated "+new Date().toLocaleTimeString()+" · refreshes every 60 seconds.");
 }catch(err){setLive("Live feed unavailable: "+err.message,true)}
 finally{liveBusy=false}
}
function setLive(message,bad=false){const el=$("liveStatus");if(el){el.textContent=message;el.classList.toggle("error",!!bad)}}
function stopLiveScanner(){if(liveTimer){clearInterval(liveTimer);liveTimer=null}setLive("Scanner stopped.")}
$("liveScanNow").onclick=liveCryptoScan;
$("liveStart").onclick=()=>{if($("market").value!=="Crypto"){setLive("Choose Crypto first. Other market feeds are not connected yet.",true);return}if(liveTimer)clearInterval(liveTimer);liveCryptoScan();liveTimer=setInterval(liveCryptoScan,60000);setLive("AUTOSCAN ACTIVE · checking every 60 seconds.")};
$("liveStop").onclick=stopLiveScanner;

if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});render();
