export default {
 async fetch(request, env) {
  const url=new URL(request.url);
  if(url.pathname.startsWith("/api/")) {
   if(url.pathname!=="/api/candles") return Response.json({error:"Unknown API route."},{status:404});
   const market=url.searchParams.get("market"),symbol=url.searchParams.get("symbol"),interval=url.searchParams.get("interval");
   if(!symbol||!interval) return Response.json({error:"Symbol and timeframe are required."},{status:400});
   if(market==="Pocket Option OTC") return Response.json({error:"Pocket Option OTC quotes are not available through this public market-data endpoint."},{status:422});
   try {
    if(market==="Crypto") {
     const pair=symbol.replace("/","");
     const r=await fetch("https://data-api.binance.vision/api/v3/klines?symbol="+encodeURIComponent(pair)+"&interval="+encodeURIComponent(interval)+"&limit=100");
     const d=await r.json();
     if(!r.ok||!Array.isArray(d)) return Response.json({error:d.msg||"Binance does not list this spot pair."},{status:r.status||502});
     const candles=d.slice(0,-1).map(x=>({time:Number(x[6]),open:+x[1],high:+x[2],low:+x[3],close:+x[4],volume:+x[5]}));
     return Response.json({candles,source:"Binance public spot candles"},{headers:{"Cache-Control":"no-store"}});
    }
    if(!env.TWELVEDATA_API_KEY) return Response.json({error:"Twelve Data is not connected yet. Add TWELVEDATA_API_KEY as a Cloudflare Worker secret."},{status:503});
    const api=new URL("https://api.twelvedata.com/time_series");
    api.searchParams.set("symbol",symbol);api.searchParams.set("interval",interval);api.searchParams.set("outputsize","100");api.searchParams.set("timezone","UTC");api.searchParams.set("apikey",env.TWELVEDATA_API_KEY);
    const r=await fetch(api.toString());const d=await r.json();
    if(!r.ok||d.status==="error"||!Array.isArray(d.values)) return Response.json({error:d.message||"Provider has no accessible candle data for this symbol/timeframe."},{status:r.status||422});
    const ms={"1min":60000,"5min":300000,"15min":900000,"30min":1800000,"1h":3600000,"4h":14400000,"1day":86400000,"1week":604800000};\n    let candles=d.values.slice().reverse().map(x=>({time:Date.parse(x.datetime+"Z"),open:+x.open,high:+x.high,low:+x.low,close:+x.close,volume:+(x.volume||0)})).filter(x=>Number.isFinite(x.close)&&Number.isFinite(x.time));\n    if(interval==="1month"){const z=new Date(candles.at(-1).time),next=new Date(Date.UTC(z.getUTCFullYear(),z.getUTCMonth()+1,1));if(next.getTime()>Date.now())candles.pop()}else if(ms[interval]&&candles.length&&candles.at(-1).time+ms[interval]>Date.now())candles.pop();
    return Response.json({candles,source:"Twelve Data · "+(d.meta?.exchange||"market feed")},{headers:{"Cache-Control":"no-store"}});
   } catch(e) { return Response.json({error:"Market data request failed: "+e.message},{status:502}); }
  }
  return env.ASSETS.fetch(request);
 }
};