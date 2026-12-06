import fs from 'node:fs'; import assert from 'node:assert/strict';
const source=fs.readFileSync('src/lib/data.ts','utf8'), widget=fs.readFileSync('src/components/SearchWidget.tsx','utf8'), json=JSON.parse(fs.readFileSync('public/data/airport-directory-all.json','utf8'));
const match=source.match(/AIRPORT_DISPLAY_REGION_OVERRIDES: Record<string, string> = \{([\s\S]*?)\n\}/); assert.ok(match,'display override map exists');
const entries=[...match[1].matchAll(/^\s{2}([A-Z]{3}):\s*'([^']+)',?\s*$/gm)].map(m=>[m[1],m[2]]); assert.equal(entries.length,15,'exactly 15 reviewed code overrides');
assert.ok(widget.includes('getAirportDisplayRegion(airport)'),'autocomplete uses display-region helper'); assert.ok(widget.includes('getAirportDisplayRegion'),'helper imported'); assert.ok(Array.isArray(json.airports),'airport directory payload shape');
for(const [code,label] of entries){const rows=json.airports.filter(a=>a.code===code&&a.type==='airport');assert.equal(rows.length,1,`${code} exists exactly once`);assert.ok(rows[0].countryCode&&rows[0].country,`${code} original country metadata retained`);assert.ok(label.length>0,`${code} label nonempty`);}
for(const code of ['ANA','AIY','PTL','SZH','KRV','MZS','SWN','GTC','HNG','MDR','HRA','TRT','DWS','MWS','LTH','PHH','WRH','MUU','BCJ','SSD','CGX','PBA','CSW']) assert.ok(!match[1].includes(`${code}:`),`${code} distant collision not overridden`);
console.log(`PASS: ${entries.length} neutral display overrides; mapped airports unique; source country metadata retained; 23 distant collisions excluded.`);
