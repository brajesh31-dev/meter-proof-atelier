import assert from "node:assert/strict";
import test from "node:test";
import {valid,receipt,progress,plates} from "../site/model.mjs";
test("Exhaustive bounded valid states and independent category table",()=>{
  const table=[["Optimum","Suboptimal","Least favorable"],
    ["Suboptimal","Optimum","Suboptimal"],["Least favorable","Suboptimal","Optimum"]];
  let count=0;
  for(let min=0;min<=9;min++)for(let max=min+1;max<=10;max++)
    for(let low=min;low<=max;low++)for(let high=low;high<=max;high++)
      for(let optimum=min;optimum<=max;optimum++)for(let value=min;value<=max;value++){
        const s={min,max,low,high,optimum,value};
        const groups=[[],[],[]];
        for(let k=min;k<=max;k++){
          groups[k<low?0:k<=high?1:2].push(k);
        }
        const g=groups.findIndex(a=>a.includes(value));
        const o=groups.findIndex(a=>a.includes(optimum));
        assert.equal(valid(s),true);
        const r=receipt(s);
        assert.equal(r.category,table[o][g]);
        assert.equal(r.region,["Low","Middle","High"][g]);
        assert.equal(r.fraction,(value-min)/(max-min));
        count++;
      }
  assert.ok(count>10000);
});
test("All 32 task combinations and invalid states",()=>{
  for(let mask=0;mask<16;mask++)for(const unknown of [true,false]){
    const n=mask.toString(2).split("1").length-1;
    assert.deepEqual(progress(mask,unknown),{completed:n,max:4,position:unknown?-1:n/4});
  }
  assert.throws(()=>receipt({...plates.balance,min:10}),RangeError);
  assert.throws(()=>receipt({...plates.balance,value:11}),RangeError);
  assert.throws(()=>progress(16,false),RangeError);
});
