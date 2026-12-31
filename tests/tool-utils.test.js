const test = require('node:test');
const assert = require('node:assert/strict');
const { safeText, fitDimensions, validateResize, readConfig } = require('../tool-utils.js');
test('untrusted archive and image names are rendered as text', () => {
  assert.equal(safeText('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(safeText("a&b's.txt"), "a&amp;b&#39;s.txt");
});
test('90-degree rotation preserves aspect ratio and fits the rotated canvas', () => {
  assert.deepEqual(fitDimensions(200, 100, 100, 200, 90, 'contain'), {width:200,height:100});
  assert.deepEqual(fitDimensions(100, 200, 200, 100, 270, 'contain'), {width:100,height:200});
});
test('contain, cover and fill use pre-rotation output bounds', () => {
  assert.deepEqual(fitDimensions(200, 100, 100, 100, 0, 'contain'), {width:100,height:50});
  assert.deepEqual(fitDimensions(200, 100, 100, 100, 0, 'cover'), {width:200,height:100});
  assert.deepEqual(fitDimensions(200, 100, 80, 120, 90, 'fill'), {width:120,height:80});
});
test('invalid or unsafe dimensions, grid sizes and icon formats are rejected', () => {
  const valid = {w:1080,h:1080,cols:3,rows:3,split:'grid',fmt:'image/png'};
  assert.doesNotThrow(() => validateResize(valid));
  assert.throws(() => validateResize({...valid,w:0}));
  assert.throws(() => validateResize({...valid,w:9000}));
  assert.throws(() => validateResize({...valid,cols:101}));
  assert.throws(() => validateResize({...valid,fmt:'image/x-icon'}));
  assert.doesNotThrow(() => validateResize({...valid,w:64,h:64,fmt:'image/x-icon'}));
});
test('corrupt saved settings fall back safely', () => {
  assert.equal(readConfig({getItem:()=>'{broken'},'key'),null);
  assert.equal(readConfig({getItem:()=> '[]'},'key'),null);
  assert.deepEqual(readConfig({getItem:()=> '{"w":64}'},'key'),{w:64});
  assert.equal(readConfig({getItem:()=>{throw Error('disabled')}},'key'),null);
});
