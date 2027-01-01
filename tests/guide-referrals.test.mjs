import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {eventProperties} from '../plugins/sl-ui-library/scripts/analytics-core.mjs';

const env={channel:'website',version:'1.4.0',environment:'qa'};
const input={page:'article',language:'en',slug:'animated-buttons',action:'copy_success'};
test('Only fixed source categories survive in guide views and actions',()=>{
 for(const [referrer,sourceTag,source,method] of [
  ['', 'chatgpt.com','chatgpt','utm'],
  ['https://unknown.example/private','PERPLEXITY.AI','perplexity','utm'],
  ['', 'claude.ai','claude','utm'],
  ['', 'gemini.google.com','gemini','utm'],
  ['', 'copilot.microsoft.com','copilot','utm'],
  ['https://www.google.com/private','chatgpt.com','google','referrer'],
  ['https://chatgpt.com/private','gemini','chatgpt','referrer'],
  ['https://sltowl.com/','chatgpt.com','internal','referrer'],
  ['https://chatgpt.com.fake.example/private','chatgpt.com.fake.example','other','referrer'],
  ['', 'chatgpt.com/private','direct','none'],
  ['', '__proto__','direct','none'],
  ['', undefined,'direct','none']
 ])for(const type of ['$pageview','article_action']){
  const props=eventProperties(type,{...input,referrer,sourceTag,traffic_source:'private',source_method:'private'},env);
  assert.equal(props.traffic_source,source);
  assert.equal(props.source_method,method);
  assert.doesNotMatch(JSON.stringify(props),/private|chatgpt\.com|__proto__|utm_source|sourceTag/);
 }
});

test('Published facts and links agree with both offline catalogues',()=>{
 const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
 const {version}=JSON.parse(read('package.json'));
 const count=JSON.parse(read('plugins/sl-ui-library/assets/catalog.json')).components.length;
 const motion=JSON.parse(read('plugins/sl-ui-library/assets/motion.json')).motions.length;
 for(const prefix of ['','ru/']){
  const root='public/'+prefix+'docs/';
  const docs=read(root+'index.html'), intro=read(prefix?'README.ru.md':'README.md');
  for(const file of [docs,intro])for(const token of ['SL UI Library '+version,count+' ',motion+' '])assert.ok(file.includes(token),token);
  for(const slug of ['ui-animation-examples','button-ripple-effect']){
   const path='/'+prefix+'docs/articles/'+slug+'/';
   assert.ok(intro.includes('https://sltowl.com'+path));
   assert.ok(read(root+'articles/animated-buttons/index.html').includes('href="'+path+'"'));
   assert.ok(read('public'+path+'index.html').includes('itemprop="headline"'));
  }
  const table=read(root+'articles/toggle-checkbox-button/index.html').match(/<table class="guide-choices">[\s\S]*?<\/table>/g);
  assert.equal(table?.length,1);
  assert.equal(table[0].match(/scope="row"/g).length,3);
 }
});
