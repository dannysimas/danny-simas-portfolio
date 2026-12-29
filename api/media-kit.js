import {validateMediaKit} from '../concepts/motion-lab/media-kit-data.mjs';
import fallback from '../concepts/motion-lab/media-kit-snapshot.json' with {type:'json'};
const FEED='https://raw.githubusercontent.com/dannysimas/danny-simas-portfolio/refs/heads/media-kit-data/media-kit.json';
export function createMediaKitHandler(fetcher=fetch) {
  return async function handler(req,res) {
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options','nosniff');
    if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'});}
    let result=validateMediaKit(fallback), success=false;
    try {
      const response=await fetcher(FEED,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(5000),redirect:'error'});
      if(response.ok) {
        const body=await response.text();
        if(body.length<16000){
          const candidate=validateMediaKit(JSON.parse(body));
          if(candidate && candidate.asOf>=result.asOf){result=candidate;success=true;}
        }
      }
    } catch { /* Keep the verified bundled snapshot if the source is unavailable. */ }
    res.setHeader('Cache-Control',success?'public, max-age=0, s-maxage=300, stale-while-revalidate=900':'public, max-age=0, s-maxage=30');
    res.status(200).json(result);
  };
}
export default createMediaKitHandler();
