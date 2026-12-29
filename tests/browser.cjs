const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/meter-proof-atelier/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const meter=async(expected,region,category,fraction)=>{
    assert.deepEqual(await l("native-meter").evaluate(e=>
      ["min","max","low","high","optimum","value"].map(k=>e[k])),expected);
    await text("region",region);await text("category",category);
    await text("fraction",fraction);
    assert.ok(await l("native-meter").isVisible());
  };
  const progress=async(n,unknown)=>{
    const state=await l("native-progress").evaluate(e=>({
      max:e.max,value:e.getAttribute("value"),pos:e.position
    }));
    assert.deepEqual(state,{max:4,value:unknown?null:String(n),pos:unknown?-1:n/4});
    await text("done",n+" / 4");
    await text("position",unknown?"Indeterminate":n*25+"%");
    assert.ok(await l("native-progress").isVisible());
  };
  await meter([0,10,3,7,5,5],"Middle","Optimum","50.0%");
  await progress(0,false);
  await l("draft-value").focus();await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");await page.keyboard.press("ArrowUp");
  await l("task-0").focus();await page.keyboard.press("Space");
  await l("task-2").check();
  await text("draft-status","Draft not yet applied");
  await progress(0,false);
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await meter([0,10,3,7,5,8],"High","Suboptimal","80.0%");
  await progress(2,false);
  await l("unknown").check();await l("apply").click();await progress(2,true);
  await l("undo").click();await progress(2,false);
  await l("draft-low").fill("9");assert.equal(await l("apply").isDisabled(),true);
  await meter([0,10,3,7,5,8],"High","Suboptimal","80.0%");
  await l("reset").click();await meter([0,10,3,7,5,5],"Middle","Optimum","50.0%");
  await progress(0,false);assert.equal(await l("undo").isDisabled(),true);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=dense"]').click();
  await meter([0,10,3,7,9,2],"Low","Least favorable","20.0%");
  await l("plate").selectOption("narrow");await l("apply").click();
  await meter([2,8,4,6,5,6],"Middle","Optimum","66.7%");
  for(let i=0;i<4;i++)await l("task-"+i).check();
  await l("apply").click();await progress(4,false);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1280])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted meter and progress journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
