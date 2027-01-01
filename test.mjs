import {createRequire} from 'module';const pw=createRequire(import.meta.url)('playwright');import {fileURLToPath} from 'url';import fs from 'fs';const D=fileURLToPath(new URL('.',import.meta.url));fs.mkdirSync('/tmp/w',{recursive:true});
const b=await pw.chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+D+'連連看著色畫教案生成器_離線版.html');await p.waitForTimeout(500);await p.screenshot({path:'/tmp/w/ui.png',fullPage:true});
const save=async f=>{const [d]=await Promise.all([p.waitForEvent('download'),p.click('#pdf')]);await d.saveAs(D+f)};
await p.check('#p3');await p.check('#pF');await p.click('[data-p=fish_fine]');await p.click('[data-p=lantern_fine]');await save('範例_錦鯉_長者據點.pdf');
await p.uncheck('#p3');await p.selectOption('#aud','kid');await p.click('#clrs');await p.click('[data-p=rabbit_easy]');await save('範例_兔子_幼兒園.pdf');
const t=Date.now();await p.evaluate(()=>{__t.S.sel=__t.PICS.map(x=>x.id);__t.draw()});console.log('all 40 ms',Date.now()-t,await p.evaluate(()=>[__t.pages().length,__t.pages().filter(x=>/2\/2/.test(x.name)).length]));
await p.setViewportSize({width:380,height:800});console.log('w',await p.evaluate(()=>document.documentElement.scrollWidth));await p.screenshot({path:'/tmp/w/m.png'});await b.close();
