// Paste this into the console of any page to see where its time went
const t = performance.getEntriesByType('navigation')[0]

console.table({
  'Find the address': t.domainLookupEnd - t.domainLookupStart,
  'Say hello': t.connectEnd - t.connectStart,
  'Wait for the server': t.responseStart - t.requestStart,
  'Receive the page': t.responseEnd - t.responseStart,
})
