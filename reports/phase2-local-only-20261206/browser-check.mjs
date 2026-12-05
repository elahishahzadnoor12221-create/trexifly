import { chromium } from '@playwright/test'; import fs from 'node:fs';
const out='reports/phase2-local-only-20261206'; fs.mkdirSync(out+'/screenshots',{recursive:true}); const browser=await chromium.launch({headless:true}); const page=await browser.newPage({viewport:{width:1440,height:1100},deviceScaleFactor:1}); await page.addInitScript(()=>localStorage.setItem('trexifly-cookie-consent','accepted')); const results=[];
const pages=[
 ['hotels','/results?type=hotels&to=Dubai&out=2027-01-15&back=2027-01-20&adults=2'],
 ['flights','/results?type=flights&from=Lahore%20(LHE)&to=Dubai%20(DXB)&out=2026-12-20&back=2026-12-20&tripType=one-way&adults=1&children=0&infants=0&cabin=Economy'],
 ['transfers','/results?type=transfers&from=Dubai%20International%20Airport&to=Downtown%20Dubai&out=2027-01-15&passengers=4'],
 ['cars','/results?type=cars&from=Heathrow&to=London&out=2027-01-15&back=2027-01-20']
];
for(const [name,url] of pages){
 if(name==='flights') await page.route('**/api/flights/search?*',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,markerId:'806576',offers:[{id:'qa-EK204',airlineCode:'EK',flightNumber:'204',price:100,currency:'USD',departureAt:'2026-12-20T10:00:00Z',arrivalAt:'2026-12-20T12:00:00Z',stops:0,durationMinutes:120,bookingUrl:'https://aviasales.tpx.lv/ZOqzJHaf',trexiflyBookingUrl:'https://flights.trexifly.com/',markerId:'806576',cabinClass:'Economy'}]})}));
 await page.goto('http://127.0.0.1:4174'+url,{waitUntil:'domcontentloaded'});
 if(name==='flights') await page.getByRole('region',{name:'Flight result cards'}).waitFor({timeout:12000}); else await page.waitForTimeout(1200);
 await page.evaluate(async()=>{const imgs=[...document.images]; for(const i of imgs)i.loading='eager'; await Promise.all(imgs.map(i=>i.decode().catch(()=>{})));});
 await page.waitForTimeout(500); await page.evaluate(()=>window.scrollTo(0,0)); await page.screenshot({path:out+'/screenshots/'+name+'-desktop.png',fullPage:true,animations:'disabled'});
 const info=await page.evaluate(()=>({title:document.querySelector('h1')?.innerText,images:[...document.images].map(i=>({src:i.currentSrc||i.src,loaded:i.complete&&i.naturalWidth>0,width:i.naturalWidth})),whatsapp:!!document.querySelector('a[href^="https://wa.me"]'),visibleHeaderNavs:[...document.querySelectorAll('header nav')].filter(n=>getComputedStyle(n).display!=='none').length,footerNav:!!document.querySelector('footer nav'),stayCards:document.querySelectorAll('[aria-label="Native stay options"] article').length,vehicleImages:[...document.querySelectorAll('article img[src*="/vehicles/"]')].length,vehicleCards:document.querySelectorAll('main article').length,flightCards:document.querySelectorAll('[aria-label="Flight result cards"] article').length})); results.push({name,info});
}
await browser.close(); fs.writeFileSync(out+'/browser-checks.json',JSON.stringify(results,null,2)); console.log(JSON.stringify(results,null,2));
