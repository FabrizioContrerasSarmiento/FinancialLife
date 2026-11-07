import { EXCHANGE_ENDPOINT, parseExchangeQuote, validCurrency } from "@/lib/exchange-rates";
export async function GET(request:Request) {
  const query=new URL(request.url).searchParams;const from=query.get("from")??"";const to=query.get("to")??"";
  if(!validCurrency(from)||!validCurrency(to))return Response.json({error:"Moneda no admitida."},{status:400});
  if(from===to)return Response.json({from,to,rate:1,updatedAt:null,source:"Identidad monetaria",sourceUrl:"",kind:"Misma moneda; no requiere cotización externa"});
  try {
    // Fixed provider URL: no user amount, identity, arbitrary host or API key is sent.
    const response=await fetch(EXCHANGE_ENDPOINT,{next:{revalidate:3600},signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw new Error("Proveedor no disponible.");
    const quote=parseExchangeQuote(await response.json(),from,to);
    return Response.json(quote,{headers:{"Cache-Control":"public, max-age=300"}});
  } catch {
    return Response.json({error:"No pudimos obtener una cotización verificable para este par. El proveedor puede no estar disponible o estar bloqueado por la red. Intentá nuevamente."},{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
