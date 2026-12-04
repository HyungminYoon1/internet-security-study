// Deterministic UI regression suite with an explicitly substituted Auth/API adapter.
// This does NOT prove Neon connectivity; tools/live-account-check.mjs does that separately.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {initialState} from '../dist/src/domain/backup.js';
const userId='11111111-1111-4111-8111-111111111111',epoch='22222222-2222-4222-8222-222222222222';
const accountKey=`internet-security-account-v1:${userId}`,guestKey='internet-security-study-v1';
const week=JSON.parse(await readFile(new URL('../dist/content/week-01.json',import.meta.url),'utf8'));
const objective=week.objectives[0].id,output=resolve('output/playwright');await mkdir(output,{recursive:true});
const authErrors=(await readFile(new URL('../dist/src/cloud/neon.js',import.meta.url),'utf8')).split('export async function createNeonTransport')[0];
const stub=`
import {emptyCloud,applyChanges} from '../domain/sync.js';
import {buildCatalog,WEEK_NUMBERS} from '../domain/content.js';
const catalog=buildCatalog(await Promise.all(WEEK_NUMBERS.map(n=>fetch(new URL('../../content/week-'+String(n).padStart(2,'0')+'.json',import.meta.url)).then(r=>r.json()))));
const fixture=window.__accountTest={user:window.__returningReviewUser??null,cloud:emptyCloud('${userId}','${epoch}'),failPull:false,failSync:false,calls:0};
fixture.cloud.serverNow=Date.now();
${authErrors}
export async function createNeonTransport(){return{
 session:async()=>fixture.user,
 rpc:async(name,request)=>{
   fixture.calls++;
   if(name==='study_pull'){if(fixture.failPull)throw new Error('NETWORK');return structuredClone(fixture.cloud);}
   if(fixture.failSync)throw Object.assign(new Error('INVALID_REQUEST'),{code:'22023'});
   if(name!=='study_sync')throw new Error('UNSUPPORTED_TEST_RPC');
   const r=applyChanges(fixture.cloud,request.changes,catalog);fixture.cloud=r.cloud;fixture.cloud.serverNow=Date.now();
   return{status:r.conflicts.length?'conflict':'ok',...r,acceptedVersions:structuredClone(r.cloud.versions),acceptedRevision:r.cloud.revision};
 }
};}`;
let browser;const results=[],server=spawn(process.execPath,['tools/serve.mjs','0'],{stdio:['ignore','pipe','pipe'],windowsHide:true});
const base=await new Promise((done,reject)=>{const t=setTimeout(()=>reject(new Error('server timeout')),10000);server.stdout.on('data',b=>{const m=b.toString().match(/Local: (http:\/\/127\.0\.0\.1:\d+\/)/);if(m){clearTimeout(t);done(m[1]);}});server.once('error',reject);});
async function check(name,fn){
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'ko-KR'});const page=await context.newPage();page.setDefaultTimeout(10000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await context.route('**/src/cloud/neon.js',route=>route.fulfill({contentType:'text/javascript',body:stub}));
 try{await fn(page);assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}
 catch(e){results.push({name,status:'FAIL',message:e.message});console.error('FAIL',name,e.message);await page.screenshot({path:resolve(output,`account-ui-fail-${results.length}.png`)}).catch(()=>{});}
 finally{await context.close();}
}
async function connectFixture(page){
 await page.waitForFunction(()=>window.__accountTest);
 await page.evaluate(id=>{window.__accountTest.user={id,email:'fixture@example.invalid',emailVerified:true};},userId);
 await page.getByRole('button',{name:'기존 WEB LAB 로그인 연결',exact:true}).click();
 await page.getByRole('button',{name:'지금 동기화',exact:true}).waitFor();
}
async function login(page){await page.goto(base+'#account');await connectFixture(page);}
async function settle(page){await page.getByText(/마지막 동기화 ·/).waitFor();}
try{
 browser=await chromium.launch({headless:true});
 await check('guest original survives login, explicit additive import and return to guest',async page=>{
  await page.goto(base);const guest=initialState();guest.read=[objective];guest.bookmarks=['w01-q001'];const raw=JSON.stringify(guest);
  await page.evaluate(({guestKey,raw})=>localStorage.setItem(guestKey,raw),{guestKey,raw});await page.reload();
  await login(page);await settle(page);assert.match(await page.locator('.account-panel .muted').innerText(),/읽기 0개/);
  assert.equal(await page.locator('.account-layout > .stack').evaluate(node=>[...node.childNodes].some(child=>child.nodeType===3&&child.textContent.trim()==='0')),false,'No stray zero should be rendered for an empty conflict list');
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),guestKey),raw);
  await page.getByRole('button',{name:'이 브라우저 기록 가져오기',exact:true}).click();await page.locator('#confirm-yes').click();
  await page.waitForFunction(()=>document.querySelector('.account-panel .muted')?.textContent.includes('읽기 1개'));await settle(page);
  assert.match(await page.locator('.account-panel .muted').innerText(),/읽기 1개/);
  await page.getByRole('button',{name:'비로그인 학습으로 전환',exact:true}).click();await page.getByRole('link',{name:'WEB LAB 계정으로 로그인'}).waitFor();
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),guestKey),raw);
  const persisted=await page.evaluate(()=>JSON.stringify(localStorage));assert.ok(!persisted.includes('not-a-real-password'));assert.ok(!persisted.includes('fixture@example.invalid'));
 });
 await check('opening a final review link uses the returning account without editing the guest record',async page=>{
  const guest=initialState();guest.read=[objective];const raw=JSON.stringify(guest);
  await page.addInitScript(({key,raw,id})=>{
    window.__returningReviewUser={id,emailVerified:true};
    localStorage.setItem(key,raw);
    localStorage.setItem('internet-security-account-mode-v1','account:'+id);
  },{key:guestKey,raw,id:userId});
  await page.goto(base+'#final-review/w13');
  await page.getByRole('heading',{name:'13주차 · 통합보안관제',exact:true}).waitFor();
  await page.waitForFunction(()=>window.__accountTest.calls>0&&document.querySelector('#storage-mode').textContent.includes('계정 기록'));
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),guestKey),raw,'guest record changed while restoring the account');
  await page.waitForFunction(()=>document.querySelector('[data-exam="final"]').getAttribute('aria-pressed')==='true');
  await page.locator('[data-route="learn"]').click();
  await page.getByRole('link',{name:'기말 핵심 복습 · O/X와 주관식'}).waitFor();
 });
 await check('initial connection failure offers a working manual retry',async page=>{
  await page.goto(base+'#account');await page.waitForFunction(()=>window.__accountTest);await page.evaluate(()=>window.__accountTest.failPull=true);
  await connectFixture(page);
  await page.getByText('아직 계정 기록을 불러오지 못했습니다.',{exact:true}).waitFor();
  await page.evaluate(()=>window.__accountTest.failPull=false);await page.getByRole('button',{name:'지금 동기화',exact:true}).click();await settle(page);
 });
 await check('a blocked account never labels an unrecorded answer as recorded feedback',async page=>{
  await login(page);await settle(page);await page.evaluate(()=>window.__accountTest.failSync=true);
  await page.goto(base+'#lesson/'+objective);await page.getByRole('button',{name:'STEP 04 문제 적용',exact:true}).click();
  await page.goto(base+'#account');await page.getByRole('button',{name:'지금 동기화',exact:true}).click();await page.getByRole('heading',{name:'자동 동기화를 멈췄습니다',exact:true}).waitFor();
  await page.goto(base+'#practice');await page.getByRole('button',{name:'이 문제 풀기',exact:true}).first().click();
  await page.getByRole('radio').first().check();await page.getByRole('button',{name:'정답 확인',exact:true}).click();
  assert.equal(await page.locator('#feedback').count(),0);assert.equal(await page.getByRole('button',{name:'정답 확인',exact:true}).count(),1);
 });
 await check('missing session keeps guest study and prompts portal authentication',async page=>{
  await page.goto(base+'#account');
  await page.getByRole('button',{name:'기존 WEB LAB 로그인 연결'}).click();
  await page.getByText('WEB LAB 계정에서 로그인과 이메일 인증을 마친 뒤 다시 연결해 주세요.').first().waitFor();
  assert.equal(await page.locator('input[type=password]').count(),0);
  assert.equal(await page.evaluate(()=>window.__accountTest.calls),0);
 });
 await check('legacy unbound opt-in requires one deliberate account connection',async page=>{
  await page.goto(base);await page.evaluate(()=>localStorage.setItem('internet-security-account-mode-v1','account'));await page.reload();
  await page.locator('#account-notice').filter({hasText:'기존 기록은 보관했습니다'}).waitFor();
  await page.getByRole('link',{name:'계정·동기화',exact:true}).first().click();
  await connectFixture(page);await settle(page);
  assert.equal(await page.locator('#account-notice').isVisible(),false);
 });
 await check('corrupt account bytes are preserved and cannot overwrite guest records',async page=>{
  await page.goto(base);await page.evaluate(key=>localStorage.setItem(key,'{broken account'),accountKey);await login(page);
  await page.getByRole('heading',{name:'자동 동기화를 멈췄습니다',exact:true}).waitFor();
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),accountKey),'{broken account');
  assert.equal(await page.getByRole('button',{name:'계정 기록으로 다시 연결',exact:true}).count(),1);
 });
 await check('historical bookmark opens the replacement and removal clears the saved list',async page=>{
  await page.goto(base);const state=initialState();state.bookmarks=['w01-q001'];await page.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:guestKey,value:state});await page.reload();
  await page.goto(base+'#practice');await page.getByRole('button',{name:'저장한 문제만',exact:true}).click();await page.getByRole('button',{name:'이 문제 풀기',exact:true}).click();
  assert.doesNotMatch(await page.locator('#question-title').innerText(),/교안|오기를/);
  await page.getByRole('button',{name:'저장한 문제 ✓',exact:true}).click();await page.getByRole('button',{name:'연습 목록',exact:true}).click();
  await page.getByRole('heading',{name:'조건에 맞는 문제가 없습니다.',exact:true}).waitFor();
 });
 await check('account connection delegates credentials and fits 320px',async page=>{
  await page.goto(base+'#account');await page.setViewportSize({width:320,height:844});
  assert.equal(await page.getByRole('link',{name:'WEB LAB 계정으로 로그인'}).getAttribute('href'),'https://hyungminyoon1.github.io/web-lab-account/#from=internet-security-study');
  assert.equal(await page.locator('input[type=password]').count(),0);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.screenshot({path:resolve(output,'account-connect-mobile.png'),fullPage:true});
 });
}finally{await browser?.close();server.kill();await writeFile(resolve(output,'account-ui-results.json'),JSON.stringify({kind:'test-double browser UI',results},null,2),'utf8');}
console.log(`${results.filter(r=>r.status==='PASS').length}/${results.length} account UI scenarios passed.`);
if(results.some(r=>r.status!=='PASS'))process.exitCode=1;
