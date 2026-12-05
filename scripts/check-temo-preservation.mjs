import fs from 'node:fs';
import assert from 'node:assert/strict';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = fs.readFileSync(new URL('../assets/temo-refurbishment.css', import.meta.url), 'utf8');
const js = fs.readFileSync(new URL('../assets/temo-refurbishment.js', import.meta.url), 'utf8');
const checks = [
  ['existing Supabase project URL is retained', html.includes("https://fewyvboiahnajfoqfewa.supabase.co")],
  ['existing Supabase publishable key is retained', html.includes("sb_publishable_pAKfvJY3isWe6Ip-akzAEg_cwcmEuwt")],
  ['Supabase client still uses the existing configuration', /window\.supabase\.createClient\(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY\)/.test(html)],
  ['Supabase auth explicitly persists sessions in the existing project storage key', html.includes('persistSession:true') && html.includes('autoRefreshToken:true') && html.includes("storageKey:'sb-fewyvboiahnajfoqfewa-auth-token'")],
  ['GeoMarket is not embedded in the Overview page', !html.includes('class="temo-overview-map-section"') && !html.includes('id="overviewGeoMap"')],
  ['GeoMarket remains available on its dedicated page', html.includes('id="page-geomarket"') && html.includes("if(page==='geomarket')loadGeoMarket()")],
  ['Overview navigation does not initialize GeoMarket', !html.includes("if(page==='home'){loadOverviewNews();setTimeout(()=>loadOverviewMap(),150);}")],
  ['administrator page retains its role guard', /page==='admin'&&!isAdmin\(\)/.test(html)],
  ['verification workspace retains its capability guard', /page==='verification'&&!canOpenVerification\(\)/.test(html)],
  ['account-review restrictions remain present', html.includes('isAccountReviewRestricted()') && html.includes('isOpsRestricted()')],
  ['cash and barter trade choices remain available', html.includes('Cash') && html.includes('Barter') && html.includes('Both')],
  ['existing published-only map query remains in place', html.includes(".eq('listing_status','published')")],
  ['existing approved-service map query remains in place', html.includes(".eq('approval_status','approved')")],
  ['map registry is initialized before startup map calls', html.indexOf('const temoDisplayMaps={};') >= 0 && html.indexOf('const temoDisplayMaps={};') < html.indexOf('initSupabase();setTimeout(()=>{loadOverviewNews();loadOverviewMap();},500)')],
  ['refurbishment stylesheet is linked', html.includes('./assets/temo-refurbishment.css')],
  ['refurbishment map script is linked', html.includes('./assets/temo-refurbishment.js')],
  ['Android layout refinements are present', css.includes('@media (max-width: 720px)') && css.includes('env(safe-area-inset-bottom)')],
  ['reduced-motion preferences are respected', css.includes('prefers-reduced-motion: reduce')],
  ['GeoMarket refresh uses existing public data function', js.includes('window.fetchTemoPublicMapPins(filter ||') && js.includes('window.loadGeoMarket')],
  ['map coordinates are range-checked before rendering', js.includes('lat >= bounds.south') && js.includes('lon <= bounds.east')]
];
for (const [name, passed] of checks) console.log((passed ? 'PASS ' : 'FAIL ') + name);
assert.ok(checks.every(([, passed]) => passed), 'TEMO preservation/quality gate failed.');
assert.ok(!/service[_-]?role/i.test(html), 'A service-role credential must never appear in the public app.');
console.log('\nTEMO static preservation checks passed. These checks do not replace authenticated Supabase/RLS testing.');
