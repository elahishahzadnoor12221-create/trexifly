import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const root = process.cwd()
const dist = join(root, 'dist', 'client')
const origin = 'https://trexifly.com'
const routes = [
  ['/', 'Trexifly | Compare Flights, Hotels, Car Rentals & Airport Transfers', 'Compare flights, hotels, car rentals, activities and airport transfers with Trexifly. Explore travel options in Pakistan and worldwide, then book with trusted partners.', 'Compare flights, stays and travel services with Trexifly'],
  ['/about', 'About Trexifly | Worldwide Travel Discovery & Metasearch', 'Learn how Trexifly helps travellers discover and compare flights, accommodation, car rentals, activities and airport transfers worldwide.', 'Worldwide Travel Discovery & Metasearch'],
  ['/contact', 'Contact Trexifly | Travel Support & Enquiries', 'Contact Trexifly for website support, travel enquiries and route comparison assistance. Find our WhatsApp travel desk and enquiry options.', 'Contact Us & Travel Support Desk'],
  ['/privacy-policy', 'Privacy Policy | Trexifly', 'Read the Trexifly privacy policy and learn how browser preferences, optional analytics, contact enquiries and affiliate referrals are handled.', 'Privacy Policy'],
  ['/terms', 'Terms & Conditions of Use | Trexifly', 'Review Trexifly terms for travel discovery, partner referrals, indicative prices, bookings and affiliate relationships.', 'Terms & Conditions of Use'],
  ['/affiliate-disclosure', 'Affiliate Disclosure | Trexifly', 'Learn how Trexifly partner referrals work, how affiliate links may earn a commission and why booking providers control final prices and terms.', 'Affiliate Disclosure'],
  ['/umrah', 'Umrah & Hajj Packages from Pakistan | Trexifly', 'Explore economy, executive family and VIP Haram-view Umrah packages from Pakistan. Enquire about current rates and tailored Hajj arrangements.', 'Umrah & Hajj Packages'],
  ['/pakistan-tours', 'Pakistan Northern Areas Tours | Hunza, Skardu & Swat | Trexifly', 'Explore Hunza, Attabad Lake, Skardu, Deosai and Swat tour ideas. Plan a northern Pakistan trip with Trexifly.', 'Pakistan Northern Areas Tours'],
  ['/guides', 'Travel Guides & Route Insights | Trexifly', 'Read practical travel guides on airport transfers, comparing flights, baggage rules, Hunza and Skardu seasons, and safe road travel in northern Pakistan.', 'Popular Travel Guides & Route Insights'],
  ['/flights/lahore-to-dubai', 'Flights from Lahore to Dubai | Compare Airfares | Trexifly', 'Compare flight options from Lahore (LHE) to Dubai (DXB), check travel dates and review airline booking details with Trexifly.', 'Flights from Lahore to Dubai'],
  ['/flights/islamabad-to-london', 'Flights from Islamabad to London | Compare Airfares | Trexifly', 'Explore flights from Islamabad to London. Compare dates, connections, airlines and booking options on Trexifly.', 'Flights from Islamabad to London'],
  ['/hotels/hunza-valley', 'Hotels in Hunza Valley, Pakistan | Compare Stays | Trexifly', 'Explore hotels and stays in Hunza Valley, Pakistan. Compare locations, dates and accommodation options with Trexifly.', 'Hotels in Hunza Valley'],
  ['/hotels/skardu', 'Hotels in Skardu, Pakistan | Compare Stays | Trexifly', 'Compare accommodation options in Skardu, Pakistan. Check stay dates, guest details and property booking terms.', 'Hotels in Skardu'],
  ['/guides/stays-dubai-makkah', 'Where to Stay in Dubai and Makkah: Neighbourhoods, Transport and Hotel Planning | Trexifly', 'An independent planning guide to choosing accommodation in Dubai and Makkah, comparing locations, transport, guest needs and booking terms.', 'Where to Stay in Dubai and Makkah'],
  ['/guides/stays-london-europe', 'London and Europe Hotel Guide: Areas, Rail Connections and Booking Checks | Trexifly', 'Plan a London or European city stay with neighbourhood guidance, public transport considerations and a consistent hotel comparison checklist.', 'London and Europe Hotel Guide'],
  ['/guides/stays-new-york-toronto', 'New York and Toronto Hotel Guide: Neighbourhoods, Transit and Cross-Border Trips | Trexifly', 'Compare accommodation areas in New York City and Toronto, including transit access, airport journeys, taxes and booking conditions.', 'New York and Toronto Hotel Guide'],
  ['/guides/stays-sydney-auckland', 'Sydney and Auckland Accommodation Guide: Waterfronts, Transport and Seasonal Planning | Trexifly', 'Explore where to stay in Sydney and Auckland, how to plan airport transfers and what to check when comparing hotel rates.', 'Sydney and Auckland Accommodation Guide'],
  ['/guides/stays-northern-pakistan', 'Northern Pakistan Stays Guide: Hunza, Skardu, Naran and Seasonal Access | Trexifly', 'Plan accommodation in northern Pakistan with practical advice on valley bases, road access, weather flexibility and property verification.', 'Northern Pakistan Stays Guide'],
  ['/guides/international-airport-transfers', 'How to Book International Airport Transfers Smoothly: Step-by-Step Traveler Guide | Trexifly', 'Learn how to plan an international airport transfer, choose the correct airport, enter a hotel address and compare transfer options online with Trexifly.', 'How to Book International Airport Transfers Smoothly'],
  ['/guides/hunza-skardu-best-time', 'Best Time to Visit Hunza & Skardu: Seasonal Weather & Travel Preparation Guide | Trexifly', 'Understand typical Hunza and Skardu seasons, mountain road access, flights, packing and practical preparation before travelling in northern Pakistan.', 'Best Time to Visit Hunza & Skardu'],
  ['/guides/smart-flight-comparison-tips', 'How to Compare International & Domestic Flights Smartly: Booking & Baggage Checklist | Trexifly', 'Compare international and domestic flights with practical advice on flexible dates, connections, baggage allowances and a clear pre-booking checklist.', 'How to Compare International & Domestic Flights Smartly'],
  ['/guides/northern-pakistan-road-safety-packing', 'Northern Pakistan Road Travel & Packing Checklist: Safety Tips for Mountain Routes | Trexifly', 'Prepare for northern Pakistan road trips with KKH/N-35 safety checks, vehicle readiness, weather updates, altitude awareness and a practical packing list.', 'Northern Pakistan Road Travel & Packing Checklist'],
  ['/privacy', 'Privacy Policy | Trexifly', 'Read the Trexifly privacy policy and learn how browser preferences, optional analytics, contact enquiries and affiliate referrals are handled.', 'Privacy Policy', false, '/privacy-policy'],
  ['/results', 'Travel Search Results | Trexifly', 'Review travel comparison results and confirm current availability, final prices and booking terms with the selected provider.', 'Travel Search Results', false],
  ['/my-trips', 'My Trips | Trexifly', 'View and manage travel itineraries saved in this browser on this device.', 'My Trips', false],
  ['/admin/alerts', 'Trexifly Admin | Alerts & B2B Outreach', 'Secure Trexifly administration page.', 'Trexifly Admin', false],
  ['/admin/affiliates', 'Trexifly Admin | Affiliate Performance', 'Secure Trexifly affiliate reporting page.', 'Trexifly Admin', false]
]
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const base = readFileSync(join(dist, 'index.html'), 'utf8')
const faqPaths = new Set(['/flights/lahore-to-dubai','/flights/islamabad-to-london','/hotels/hunza-valley','/hotels/skardu'])
const homepageFaq = [
  { question: 'What can I compare on Trexifly?', answer: 'Trexifly helps you explore and compare flight, accommodation, car rental, activity and airport transfer options in one place. The services and availability shown depend on the selected destination, dates and partner inventory.' },
  { question: 'Does Trexifly sell tickets or confirm bookings?', answer: 'No. Trexifly is a travel discovery and metasearch platform. When you choose an option, you continue to the independent airline, hotel, rental or travel provider to confirm availability, final price, payment and booking conditions.' },
  { question: 'Are the prices shown on Trexifly guaranteed?', answer: 'Prices and availability can change and may be indicative until the provider confirms them. Always review the final price, taxes, fees and conditions on the provider website before payment.' },
  { question: 'How should I compare baggage, cancellation and refund rules?', answer: 'Compare the exact fare or property terms, including checked and cabin baggage, change fees, cancellation deadlines, refund eligibility, taxes and payment charges. These rules are set by the provider and can differ between offers.' },
  { question: 'Does using an affiliate link cost me extra?', answer: 'Trexifly may earn a commission from qualifying partner referrals. This does not add a Trexifly booking fee, and the independent provider controls the final price and booking terms.' },
]

for (const [path,title,description,h1,indexable=true,canonicalOverride] of routes) {
  const file = path === '/' ? join(dist,'index.html') : join(dist,path.slice(1),'index.html')
  mkdirSync(dirname(file), {recursive:true})
  let html = existsSync(file) ? readFileSync(file,'utf8') : base
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => { try { return JSON.parse(m[1]) } catch { return null } }).filter(Boolean)
  let faq = null
  for (const schema of schemas) {
    if (schema['@type'] === 'FAQPage') faq = schema
    if (schema['@graph']) faq = schema['@graph'].find(item => item['@type'] === 'FAQPage') || faq
  }
  if (path === '/') faq = { mainEntity: homepageFaq.map(item => ({ '@type':'Question', name:item.question, acceptedAnswer:{ '@type':'Answer', text:item.answer } })) }
  else if (!faqPaths.has(path)) faq = null
  const canonical = origin + (canonicalOverride || path)
  const agency = {'@type':'TravelAgency','@id':origin+'/#travel-agency','name':'Trexifly','url':origin+'/','description':'Trexifly is a travel discovery and metasearch platform helping travellers compare flights, accommodation, car rentals, activities and airport transfers.','areaServed':{'@type':'Place','name':'Worldwide'}}
  const website = {'@type':'WebSite','@id':origin+'/#website','url':origin+'/','name':'Trexifly','publisher':{'@id':origin+'/#travel-agency'},'inLanguage':'en'}
  const graph = [agency,website]
  if (faq && faq.mainEntity && faq.mainEntity.length) graph.push({'@type':'FAQPage','@id':canonical+'#faq','url':canonical,'mainEntity':faq.mainEntity})
  const schemaTag = '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph})+'</script>'
  const tags = [
    '<title>'+esc(title)+'</title>',
    '<meta name="description" content="'+esc(description)+'" />',
    '<link rel="canonical" href="'+canonical+'" />',
    '<meta name="robots" content="'+(indexable ? 'index,follow' : 'noindex,nofollow')+'" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Trexifly" />',
    '<meta property="og:title" content="'+esc(title)+'" />',
    '<meta property="og:description" content="'+esc(description)+'" />',
    '<meta property="og:url" content="'+canonical+'" />',
    '<meta property="og:image" content="'+origin+'/trexifly-logo.png" />',
    '<meta property="og:image:alt" content="Trexifly travel discovery and comparison" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="'+esc(title)+'" />',
    '<meta name="twitter:description" content="'+esc(description)+'" />',
    '<meta name="twitter:image" content="'+origin+'/trexifly-logo.png" />'
  ]
  html = html.replace(/<title>[\s\S]*?<\/title>/i,'').replace(/<meta name="description"[^>]*>/i,'').replace(/<link rel="canonical"[^>]*>/i,'').replace(/<meta name="robots"[^>]*>/i,'').replace(/<meta property="og:[^"]+"[^>]*>/gi,'').replace(/<meta name="twitter:[^"]+"[^>]*>/gi,'').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/gi,'')
  html = html.replace('</head>',tags.join('\n    ')+'\n    '+schemaTag+'\n  </head>')
  const faqHtml = faq && faq.mainEntity ? faq.mainEntity.map(item => '<details style="padding:.8rem 0;border-top:1px solid #e2e8f0"><summary style="color:#0f172a;font-weight:700;cursor:pointer">'+esc(item.name)+'</summary><p style="margin:.65rem 0 0;color:#475569;font-size:.95rem">'+esc(item.acceptedAnswer && item.acceptedAnswer.text || '')+'</p></details>').join('') : ''
  const staticContent = '<main id="seo-prerender" aria-label="Trexifly page content" style="box-sizing:border-box;width:min(72rem,calc(100% - 2rem));margin:clamp(1rem,4vw,2rem) auto;padding:clamp(1.25rem,4vw,2rem);font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.65;color:#0f172a;background:#fff;border:1px solid #dbe7df;border-radius:1.25rem;box-shadow:0 18px 48px -32px rgba(15,23,42,.25)"><h1 style="margin:0 0 1rem;color:#134e3a;font-size:clamp(1.65rem,5vw,2.4rem);font-weight:800;line-height:1.15;letter-spacing:-.03em">'+esc(h1)+'</h1><p style="margin:.75rem 0;color:#334155;font-size:1rem">'+esc(description)+'</p><nav aria-label="Related Trexifly pages" style="display:flex;flex-wrap:wrap;gap:.5rem 1rem;margin-top:1.25rem;padding-top:1rem;border-top:1px solid #e2e8f0;font-size:.875rem"><a href="/" style="color:#134e3a;font-weight:650;text-decoration:underline;text-underline-offset:3px">Home</a> · <a href="/guides" style="color:#134e3a;font-weight:650;text-decoration:underline;text-underline-offset:3px">Travel guides</a> · <a href="/umrah" style="color:#134e3a;font-weight:650;text-decoration:underline;text-underline-offset:3px">Umrah &amp; Hajj</a> · <a href="/pakistan-tours" style="color:#134e3a;font-weight:650;text-decoration:underline;text-underline-offset:3px">Pakistan tours</a> · <a href="/contact" style="color:#134e3a;font-weight:650;text-decoration:underline;text-underline-offset:3px">Contact Trexifly</a></nav>'+(faqHtml ? '<section aria-label="Frequently asked questions" style="margin-top:1.5rem"><h2 style="margin:1.5rem 0 .75rem;color:#134e3a;font-size:1.25rem;font-weight:750">Frequently asked questions</h2>'+faqHtml+'</section>' : '')+'</main>'
  html = html.replace('<div id="root"></div>','<div id="root">'+staticContent+'</div>')
  writeFileSync(file,html)
  console.log('SEO prerendered '+path)
}
const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...routes.filter(r=>r[4] !== false).map(r=>'  <url><loc>'+origin+r[0]+'</loc></url>'),'</urlset>',''].join('\n')
writeFileSync(join(root,'public','sitemap.xml'),sitemap)
writeFileSync(join(root,'public','robots.txt'),'User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n')
writeFileSync(join(root,'public','llms.txt'),'# Trexifly\n\n> Trexifly is a travel discovery and metasearch website. It helps travellers explore and compare flights, accommodation, car rentals, activities and airport transfers, then continue to independent booking partners to confirm availability, prices and booking terms.\n\n## Main pages\n- [Home](https://trexifly.com/): Compare travel services and explore destinations.\n- [About Trexifly](https://trexifly.com/about): How the travel discovery platform works.\n- [Contact](https://trexifly.com/contact): Support and travel enquiries.\n- [Travel guides](https://trexifly.com/guides): Destination, flight and transfer planning articles.\n- [Umrah and Hajj](https://trexifly.com/umrah): Pilgrimage travel enquiry information.\n- [Pakistan tours](https://trexifly.com/pakistan-tours): Northern Pakistan destination and tour information.\n\n## Travel comparison and booking notes\n- Trexifly is a discovery and metasearch platform, not the airline, hotel, rental company or transfer operator.\n- Availability, final prices, taxes, baggage allowances, cancellation rules and booking confirmations are controlled by the independent provider.\n- Treat displayed examples and starting prices as indicative unless a provider confirms them.\n- Do not infer that a search result, affiliate link or enquiry is a confirmed booking.\n\n## Content and attribution\n- Use canonical page URLs listed in [sitemap.xml](https://trexifly.com/sitemap.xml).\n- Respect the [privacy policy](https://trexifly.com/privacy-policy), [terms](https://trexifly.com/terms) and [affiliate disclosure](https://trexifly.com/affiliate-disclosure).\n- For current inventory, schedules, prices and availability, consult the linked booking provider.\n')
writeFileSync(join(dist,'sitemap.xml'),sitemap)
writeFileSync(join(dist,'robots.txt'),readFileSync(join(root,'public','robots.txt')))
writeFileSync(join(dist,'llms.txt'),readFileSync(join(root,'public','llms.txt')))
console.log('SEO crawler assets written to source and build roots')
