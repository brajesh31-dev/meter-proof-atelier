export const plates={
  balance:{min:0,max:10,low:3,high:7,optimum:5,value:5},
  dense:{min:0,max:10,low:3,high:7,optimum:9,value:2},
  pale:{min:0,max:10,low:3,high:7,optimum:1,value:8},
  narrow:{min:2,max:8,low:4,high:6,optimum:5,value:6}
};
export const fields=["min","max","low","high","optimum","value"];
export const tasks=["Sketch","Review","Caption","Archive"];
export function valid(s){
  return fields.every(k=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<=10)&&
    s.min<s.max&&s.min<=s.low&&s.low<=s.high&&s.high<=s.max&&
    s.min<=s.optimum&&s.optimum<=s.max&&s.min<=s.value&&s.value<=s.max;
}
export function receipt(s){
  if(!valid(s))throw new RangeError("Invalid bounded meter");
  const region=v=>v<s.low?0:v>s.high?2:1;
  const distance=Math.abs(region(s.value)-region(s.optimum));
  return {region:["Low","Middle","High"][region(s.value)],
    category:["Optimum","Suboptimal","Least favorable"][distance],
    fraction:(s.value-s.min)/(s.max-s.min)};
}
export function progress(mask,unknown){
  if(!Number.isInteger(mask)||mask<0||mask>=16)throw new RangeError("Invalid tasks");
  const completed=tasks.filter((_,i)=>mask&(1<<i)).length;
  return {completed,max:tasks.length,position:unknown?-1:completed/tasks.length};
}
export const defaults={...plates.balance,mask:0,unknown:false,plate:"balance"};
