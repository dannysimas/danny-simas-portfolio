
// Strictly accept only the public, rounded statistics we display. No arbitrary
// markup, URLs or private account data are passed through to the site.
export function validateMediaKit(value, now = Date.now()) {
  if (!value || value.schema !== 1 || typeof value.asOf !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.asOf)) return null;
  const date = new Date(value.asOf + 'T00:00:00Z');
  if (!Number.isFinite(+date) || date.toISOString().slice(0,10) !== value.asOf || +date > now + 86400000) return null;
  const counts = ['totalFollowers','instagramFollowers','accountsReached','accountsEngaged','impressions'];
  const shares = ['engagementRate','topAgeShare','maleShare','femaleShare'];
  if (counts.some(key => !Number.isSafeInteger(value[key]) || value[key] < 0 || value[key] > 10000000000) || value.totalFollowers < value.instagramFollowers) return null;
  if (shares.some(key => typeof value[key] !== 'number' || !Number.isFinite(value[key]) || value[key] < 0 || value[key] > 100)) return null;
  if (Math.abs(value.maleShare + value.femaleShare - 100) > 1.1) return null;
  if (typeof value.topAge !== 'string' || !/^(?:\d{2}[–-]\d{2}|\d{2}\+)$/.test(value.topAge)) return null;
  if (!Array.isArray(value.countries) || !value.countries.length || value.countries.length > 6) return null;
  const seen = new Set();
  for (const entry of value.countries) {
    if (!entry || typeof entry.code !== 'string' || !/^[A-Z]{2}$/.test(entry.code) || seen.has(entry.code) ||
        typeof entry.share !== 'number' || !Number.isFinite(entry.share) || entry.share < 0 || entry.share > 100) return null;
    seen.add(entry.code);
  }
  if(value.countries.reduce((sum,entry)=>sum+entry.share,0)>100.5) return null;
  return {schema:1,asOf:value.asOf,...Object.fromEntries([...counts,...shares].map(key=>[key,value[key]])),topAge:value.topAge.replace('-', '–'),countries:value.countries.map(({code,share})=>({code,share})).sort((a,b)=>b.share-a.share)};
}
