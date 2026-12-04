import handler from '../api/affiliates/link.ts';
process.env.TRAVELPAYOUTS_API_TOKEN='test-only-not-a-real-secret';
process.env.TRAVELPAYOUTS_TRS='601763';
globalThis.fetch=async()=>{throw new Error('simulated Travelpayouts upstream failure')};
const cases=[
 ['trip',{id:'trip',to:'Dubai',out:'2026-12-20',back:'2026-12-23',adults:'2',children:'0',rooms:'1',childAges:''},'https://www.trip.com/t/SsY6ZaegIX2'],
 ['qeeq',{id:'qeeq',from:'Dubai Airport',to:'Dubai Airport',out:'2026-12-20',back:'2026-12-23',passengers:'2',pickupTime:'10:00',dropTime:'10:00',driverAge:'30'},'https://qeeq.tpx.lv/n9oGqafJ'],
 ['autoeurope',{id:'autoeurope',from:'Dubai Airport',to:'Dubai Airport',out:'2026-12-20',back:'2026-12-23',passengers:'2',pickupTime:'10:00',dropTime:'10:00',driverAge:'30'},'https://autoeurope.tpx.lv/1NuZscel'],
 ['kiwitaxi',{id:'kiwitaxi',from:'DXB',to:'Deira',out:'2026-12-20',back:'2026-12-20',passengers:'3',pickupTime:'10:00',dropTime:'10:00',driverAge:'30'},'https://kiwitaxi.tpx.lv/wN8KUFkg'],
 ['gettransfer',{id:'gettransfer',from:'DXB',to:'Deira',out:'2026-12-20',back:'2026-12-20',passengers:'3',pickupTime:'10:00',dropTime:'10:00',driverAge:'30'},'https://gettransfer.tpx.lv/yYXGNhMm'],
 ['tiqets',{id:'tiqets',from:'DXB',to:'Dubai',out:'2026-12-20',back:'2026-12-20',passengers:'2',pickupTime:'10:00',dropTime:'10:00',driverAge:'30'},'https://tiqets.tpx.lv/sSYehXWU'],
];
const rows=[];
for(const [id,query,expected] of cases){
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(code){this.statusCode=code;return this},json(body){throw new Error(JSON.stringify(body))},end(){}};
 await handler({method:'GET',query},res);
 const location=res.headers.Location||'';
 const ok=res.statusCode===302&&location===expected;
 rows.push({partner:id,status:res.statusCode,expectedFallback:ok,locationHost:location?new URL(location).hostname:''});
 if(!ok) throw new Error('Fallback verification failed for '+id);
}
console.log(JSON.stringify({simulatedUpstreamFailure:true,results:rows},null,2));
