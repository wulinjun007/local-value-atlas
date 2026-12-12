const test = require('node:test');
const assert = require('node:assert/strict');
const {service,personal} = require('../math.js');
const base = {orders:30,margin:80,savings:0,marketing:300,fee:1200,losses:0,cash:150,hours:8,hourly:100};
test('both sides: documented service example and break-even threshold',()=>{
  const r=service(base);
  assert.equal(r.customer,900);assert.equal(r.provider,250);assert.equal(r.breakEven,19);
  assert.ok(service({...base,orders:18}).customer<0);
  assert.ok(service({...base,orders:19}).customer>=0);
});
test('lower order count reveals customer loss',()=>assert.equal(service({...base,orders:10}).customer,-700));
test('zero contribution cannot cover investment; savings can independently cover it',()=>{
  assert.equal(service({...base,margin:0}).breakEven,null);
  assert.equal(service({...base,margin:0,savings:1500}).breakEven,0);
});
test('added customer costs reduce customer result without changing provider result',()=>{
  const r=service({...base,losses:500});assert.equal(r.customer,400);assert.equal(r.provider,250);
});
test('provider fee is transfer: increases own revenue and reduces customer result equally',()=>{
  const a=service(base),b=service({...base,fee:base.fee+100});
  assert.equal(b.customer-a.customer,-100);assert.equal(b.provider-a.provider,100);
});
test('personal example uses full time and target labor cost',()=>{
  const r=personal({revenue:3000,cost:500,hours:25,target:100});assert.deepEqual(r,{income:2500,hourly:100,economic:0});
});
test('personal loss remains negative; extra time decreases actual hourly return',()=>{
  assert.equal(personal({revenue:400,cost:500,hours:10,target:100}).income,-100);
  assert.equal(personal({revenue:3000,cost:500,hours:50,target:100}).hourly,50);
});
test('reject empty/nonfinite/negative values, fractional orders and zero personal hours',()=>{
  assert.throws(()=>service({...base,margin:NaN}),RangeError);
  assert.throws(()=>service({...base,fee:Infinity}),RangeError);
  assert.throws(()=>service({...base,orders:-1}),RangeError);
  assert.throws(()=>service({...base,orders:0.5}),RangeError);
  assert.throws(()=>personal({revenue:100,cost:0,hours:0,target:1}),RangeError);
});
