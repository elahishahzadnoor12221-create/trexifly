import { chromium } from 'playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:4177';
const out='E:/trexifly-unified-cards/reports/unified-native-cards';
fs.mkdirSync(out,{recursive:true});
const routes=[
{name:'flights-lhe-lhr',url:'/results?type=flights&from=LHE&to=LHR&out=2026-12-20&back=2026-12-28&adults=2&children=0&infants=0&cabin=Economy&tripType=round-trip&pax=2%20adults%20Economy',expected:'LHE'},
{name:'cars-dubai',url:'/results?type=cars&from=Dubai%20International%20Airport&to=Dubai%20International%20Airport&out=2026-12-20&back=2026-12-23&pickupTime=10%3A00&dropTime=10%3A00&driverAge=35',expected:'Economy Compact'},
{name:'transfers-dxb-deira',url:'/results?type=transfers&service=airport-transfer&from=Dubai%20International%20Airport&to=Deira&out=2026-12-20&back=2026-12-20&passengers=3&pax=3%20passengers',expected:'Economy Private Sedan'},
{name:'activities-dubai',url:'/results?type=tours&to=Dubai&out=2026-12-20&back=2026-12-20',expected:'City Sightseeing'},
{name:'stays-dubai',url:'/results?type=hotels&to=Dubai&out=2026-12-20&back=2026-12-23&adults=2&rooms=1',expected:'Budget City Stay'}
];
const browser=await chromium.launch({headless:true});
const results=[];
for(const viewport of [{name:'desktop',width:1440,height:1000},{name:'mobile',width:390,height:844}]){
 const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},deviceScaleFactor:1});
 for(const route of routes){
  const page=await context.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(base+route.url,{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForTimeout(1800);
  let calendarOverlap=null;
  if(route.name==='flights-lhe-lhr'){
   const dateButton=page.locator('[data-search-field="Departure / Return"] button').first();
   await dateButton.click(); await page.waitForSelector('[role="dialog"][aria-label="Flight price calendar"]',{timeout:10000});
   const dialogBox=await page.locator('[role="dialog"][aria-label="Flight price calendar"]').boundingBox();
   const searchBox=await page.locator('button[data-search-field="Search"]').boundingBox();
   calendarOverlap=!!(dialogBox&&searchBox&&dialogBox.x<searchBox.x+searchBox.width&&dialogBox.x+dialogBox.width>searchBox.x&&dialogBox.y<searchBox.y+searchBox.height&&dialogBox.y+dialogBox.height>searchBox.y);
   await page.screenshot({path:out+'/flights-calendar-open-'+viewport.name+'.png',fullPage:true,animations:'disabled'});
   await page.keyboard.press('Escape');
  }
  const body=await page.locator('body').innerText();
  const expected=body.includes(route.expected);
  const cardCount=await page.locator('article').count();
  const whatsapp=body.includes('Book via WhatsApp')||body.includes('Ask on WhatsApp');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth);
  const images=await page.locator('img').evaluateAll(xs=>xs.map(x=>({src:x.getAttribute('src'),ok:x.complete&&x.naturalWidth>0})).filter(x=>x.src&&(x.src.startsWith('/vehicles/')||x.src.includes('images.unsplash.com'))));
  const dateValues=await page.locator('input[type="date"]').evaluateAll(xs=>xs.map(x=>x.value));
  const partnerHrefs=await page.locator('a[data-affiliate-status]').evaluateAll(xs=>xs.map(x=>({label:(x.innerText||'').trim(),href:x.href,status:x.getAttribute('data-affiliate-status')})));
  const searchDetails={hasDubai:body.includes('Dubai'),hasDeira:body.includes('Deira'),hasThreePassengers:body.includes('3 passengers')};
  const screenshot=out+'/'+route.name+'-'+viewport.name+'.png';
  await page.screenshot({path:screenshot,fullPage:true,animations:'disabled'});
  results.push({route:route.name,viewport:viewport.name,http:response?.status(),expectedText:expected,articleCards:cardCount,whatsappHeaderText:whatsapp,horizontalOverflow:overflow,calendarOverlapsSearch:calendarOverlap,localImageResults:images,dateInputValues:dateValues,searchDetails,partnerHrefs,consoleErrors:errors,screenshot});
  await page.close();
 }
 await context.close();
}
await browser.close();
fs.writeFileSync(out+'/verification.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));