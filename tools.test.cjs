const test = require('node:test')
const assert = require('node:assert/strict')
const analyze = require('./tools.js')
const row = (m,v) => '2026-01-01T00:0'+m+':00Z '+v
const log = (...rows) => analyze(rows.join('\n'),'auth')
const fails = [0,1,2].map(m => row(m,'lab FAIL'))
test('sort, include boundary, reset after success',()=>{
  assert.deepEqual(log(row(5,'lab OK'),...fails,row(6,'lab OK'))[0].rows,[2,3,4,1])
  assert.equal(log(...fails,row(3,'lab OK'),row(4,'lab OK')).length,1)
})
test('expire and separate accounts',()=>{
  assert.deepEqual(log(...fails,row(6,'lab OK')),[])
  assert.deepEqual(log(...fails,row(3,'other OK')),[])
})
test('source history retains original row numbers',()=>{
  const urls = analyze([row(2,'https://EXAMPLE.org/?utm_test=a#bio'),row(1,'https://example.org/'),row(3,'https://example.org/?id=2')].join('\n'),'sources')
  assert.equal(urls.length,2)
  assert.deepEqual(urls[0].rows,[2,1])
})
for(const value of ['javascript:test','https://u:p@example.org','file:///local','bad'])
  test('reject '+value,()=>assert.throws(()=>analyze(row(0,value),'sources')))
test('validate time, status and size',()=>{
  for(const s of ['2026-02-30T00:00:00Z lab OK',row(1,'lab BAD'),'','x'.repeat(200001)]) assert.throws(()=>log(s))
})
