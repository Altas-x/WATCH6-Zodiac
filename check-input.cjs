// 可选的本地测试。使用 Node.js 24 执行 node check-input.cjs。
// 第一次取控制器故意抛出异常以检查重试。所有设备操作都用模拟对象，实际安装不需要此脚本。
const ts=require('node:module').stripTypeScriptTypes,fs=require('fs'),assert=require('node:assert/strict')
const z=true,root=__dirname+'/entry/src/main/',base=root+'ets/pages/'
const read=f=>fs.readFileSync(base+f+'.ets','utf8').replaceAll('export ','').replace(/^import .*$/gm,'')
const page=read('Index'),code=page.split('@Builder')[0].split('struct Index {')[1].replaceAll('@State ','').replace(/@(Storage(Link|Prop)|Watch)\('[^']+'\) /g,'')
let unavailable='', t=3400, serial=0,clock=new Map()
function allocate(fn,dt){let id=++serial;clock.set(id,{fn,t:t+dt});return id}
function advance(ms){let target=t+ms;while(true){let job=[...clock].filter(a=>a[1].t<=target).sort((a,b)=>a[1].t-b[1].t)[0];if(!job)break;clock.delete(job[0]);t=job[1].t;job[1].fn()}t=target}
class Result{constructor(consumed){this.consumed=consumed}}
class Empty{}
class Click{constructor(node){this.id=node.id}}
class Slide extends Click{constructor(node,n){super(node);this.n=n}}
let open=new Set(),loads=0,releases=0,plays=[],stops=[],callbacks=[],selected=[],active=false,enables=0,fails=1,nodes=true,waiting=false,queue=[],vibes=[]
const playbackParams=[]
const media={createSoundPool:async()=>{let fn;return {
 on(event,cb){assert.equal(event,'loadComplete');fn=cb},
 load:async(fd,offset,len)=>{assert.equal(offset,0);assert(len>1000);loads++;if(waiting)queue.push(()=>fn(fd+1));else fn(fd+1);return fd+1},
 play:async(id,args)=>{assert.equal(args.loop,z?-1:0);plays.push(id);playbackParams.push([args.leftVolume,args.rightVolume,args.loop]);return plays.length},
 stop:async(handle)=>stops.push(handle),release:async()=>{releases++}
}}}
const owner={getRawFdSync(path){assert(!open.has(path));open.add(path);let len=fs.statSync(root+'resources/rawfile/'+path).size;return {fd:Number(path.match(/[0-9]+/)[0]),offset:0,length:len}},closeRawFdSync(path){assert(open.delete(path))}}
const audio={StreamUsage:{STREAM_USAGE_MUSIC:0}},vibrator={startVibration:async({duration},{usage})=>{assert.equal(usage,'touch');vibes.push(duration)}}
const api={enableSmartTapAndSlideGestures(on){active=on;if(on)enables++},registerMonitor(cb){callbacks.push(cb)},unregisterMonitor(cb){callbacks=callbacks.filter(c=>c!==cb)},requestSelected(id){selected.push(id)},clearSelected(){}}
const context={animateTo:(o,f)=>f(),getHostContext(){return {resourceManager:owner}},getSmartGestureController(){if(fails-->0)throw Error('waiting for stage');return api},getFrameNodeById(id){return nodes?{id}:null}}
const types={Down:0,Up:1,Move:2,Cancel:3},intents={SLIDE_FORWARD:1,TAP:0,BACK_PRESS:2},actions={CLICK:1,SELECT:2,PAGE_FORWARD:3,SCROLL_FORWARD:4,BACK_PRESS:5}
const source=[read('Deck'),...(z?[read('Sonar')]:[read('Motion'),read('Feedback')]),page.split('@Entry')[0],'class Index { getUIContext(){ return context; }\n'+code+'\n}'].join('\n')
const cls=new Function('$r','setTimeout','clearTimeout','Date','context','Curve','GestureHandlingResolution','NoneActionProposal','OperateIntention','TouchType','ColorFilter','media','audio','vibrator','canIUse','ClickActionProposal','PageSwitchActionProposal','SmartGestureAction',ts(source)+';return new Index()')(k=>k,allocate,id=>clock.delete(id),{now:()=>t},context,{},Result,Empty,intents,types,Result,media,audio,vibrator,key=>key!==unavailable,Click,Slide,actions)
function fire(operateIntention,action){assert.equal(callbacks.length,1);return callbacks[0]({operateIntention,action})}
function touch(type,x=120,y=110){cls.touch({type,touches:[{x,y}],changedTouches:[{x,y}]})}
function tap(x=120,y=110){touch(0,x,y);advance(60);touch(1,x,y);cls.clickControl()}
function hold(y=110){touch(0,120,y);advance(580);touch(1,120,y);cls.clickControl()}
const wait=()=>new Promise(r=>setImmediate(r))
const state=()=>z?cls.lit:cls.playing
;(async()=>{
cls.aboutToAppear();cls.onPageShow();cls.screenReady();advance(980);await wait()
assert(active);assert.equal(callbacks.length,1);assert.equal(loads,z?13:4);assert.equal(cls.cards.length,z?13:105);assert.equal(selected.at(-1),'wrist_card_0');assert(enables>=2)
let before=enables;cls.onStageFocus();advance(180);assert(enables>before);assert.equal(callbacks.length,1)
let N=cls.cards.length
for(let i=0;i<N;i++){
 assert.equal(cls.pos,i)
 if(z){
  let q=fire(0);assert(q.selectedProposal instanceof Click);assert.equal(q.selectedProposal.id,'wrist_card_'+i)
  if(i%2===0)cls.clickControl()
  advance(170);cls.clickControl();assert(cls.lit&&cls.level===1);assert(fire(0).consumed);await wait()
  assert.equal(plays.at(-1),i+1)
  const level=i===12?1:0.48
  assert.deepEqual(playbackParams.at(-1),[level,level,-1])
  if(i===12){
   const count=plays.length
   hold();await wait()
   assert(cls.lit&&!cls.soundOn);assert.equal(plays.length,count);assert.equal(stops.at(-1),count)
   hold();await wait()
   assert(cls.lit&&cls.soundOn);assert.equal(plays.length,count+1);assert.equal(plays.at(-1),13)
   assert.deepEqual(playbackParams.at(-1),[1,1,-1])
  }
  advance(3800);assert(cls.lit);fire(0);advance(200);assert(!cls.lit&&cls.level===0);assert.equal(stops.at(-1),plays.length)
  advance(320)
 }
 let r=fire(1);assert(r.consumed)
 if(i<N-1){assert(r.selectedProposal instanceof Slide);assert.equal(r.selectedProposal.id,'wrist_pages');if(i%2===0)cls.nativePage(i+1)}
 advance(350);assert.equal(cls.pos,(i+1)%N);cls.nativePage(cls.pos);advance(170)
}
assert.equal(cls.pos,0)
assert.equal(fire(2).consumed,false);assert.equal(fire(99,98).consumed,false)
fire(undefined,1);advance(154);assert(state());cls.clickControl();assert(state());await wait()
if(!z){advance(1250);assert(cls.zoom>1.5);assert(cls.titleAlpha<.001)}
assert(fire(2).consumed);assert(!state())
advance(600);fire(undefined,3);advance(400);assert.equal(cls.pos,1)
nodes=false;advance(400);fire(1);assert.equal(cls.pos,2);nodes=true;advance(1000)
cls.crown({degree:-15,stopPropagation(){}});assert.equal(cls.pos,1)
advance(510);tap();advance(90);tap();assert(state());await wait()
if(z){
 const n=plays.length;hold();assert(!cls.soundOn&&state());assert.equal(plays.length,n)
 hold();await wait();assert(cls.soundOn&&state());assert.equal(plays.length,n+1);assert.equal(plays.at(-1),2)
 hold();assert(!cls.soundOn);advance(500);tap();assert(!state());advance(500);tap();assert(state());assert.equal(plays.length,n+1)
 hold();await wait();assert.equal(plays.length,n+2)
}
touch(0);touch(2,122,35);touch(1,123,30);advance(500);assert.equal(cls.pos,2);assert(!state());assert.equal(plays.length,stops.length)
hold(26);advance(250);assert(cls.inTest);assert.equal(selected.at(-1),'wrist_panel')
let counts=[cls.tapCount,cls.slideCount];fire(0);advance(360);fire(1);advance(290);assert.deepEqual([cls.tapCount,cls.slideCount],[counts[0]+1,counts[1]+1]);assert.equal(cls.pos,2);assert(!state())
hold();advance(980);assert(active);assert.deepEqual([cls.tapCount,cls.slideCount],[0,0]);tap();assert(!cls.inTest);advance(550)
fire(0);cls.onPageHide();advance(700);await wait();assert(!state());assert(!active);assert.equal(callbacks.length,0);assert.equal(open.size,0);assert.equal(clock.size,0)
if(z){
 waiting=true;cls.onPageShow();advance(150);fire(0);advance(180);await wait()
 assert(state());const total=plays.length;assert.equal(queue.length,13);queue.splice(0).forEach(f=>f());await wait();assert.equal(plays.length,total+1)
 cls.onPageHide();cls.onPageShow();cls.onPageHide();await wait();assert.equal(open.size,0);assert.equal(stops.length,plays.length)
}
unavailable='SystemCapability.Multimedia.Media.SoundPool';cls.onPageShow();advance(1000);await wait();let m=plays.length;fire(0);advance(350);await wait();assert(state());assert.equal(plays.length,m);cls.onPageHide();cls.aboutToDisappear();await wait();assert.equal(open.size,0);assert.equal(clock.size,0)
console.log('PASS',z?'Zodiac':'LingFu',N,'pages; rearm, monitor, selection, proposals, delayed/no callback, dedupe, crown, taps, diagnostic, per-page volume, combined mute/resume, hide, releases OK.',{enables,loads,plays:plays.length,stops:stops.length,releases})
})().catch(e=>{console.error(e);process.exitCode=1})
