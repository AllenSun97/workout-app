/* =========================================================
   fx.js · 新風格的「手感」和「聲音」（預覽版）
   ---------------------------------------------------------
   不改 app.js，只在外面聽點擊、看畫面變化：
   ① 恢復度圓弧依狀態換色（data-lvl）
   ② 聲音：一套「木頭」音色（木魚、響棒），乾、短、不吵，適合一組一組按不停的訓練中畫面
      · 按鈕、分頁：tap
      · 勾一組完成：toggle；取消勾：不出聲
      · 破紀錄（獎盃提示）：success
      · 休息時間到：notify（靜音時改回原本的嗶嗶聲，計時提醒不會因為靜音就消失）
   ③ 首頁右上角多一顆喇叭鈕，可以關掉聲音（記在 localStorage 的 sound:muted，不碰原本的資料）
   iPhone 網頁沒有震動 API，所以沒有觸覺回饋。
   音檔來源：Construct SOUND skill 的 wood 音色（CC0 公眾領域）。
   ========================================================= */
(function(){
'use strict';
var WORLD='ceramic',BASE='sounds/'+WORLD+'/',TAKES=4,VOL=.4;
var MOMENTS=['tap','toggle','send','success','error','notify'];
var MUTE_KEY='sound:muted';
var ctx=null,master=null,buf={},last={},loading=null;
var RM=function(){return matchMedia('(prefers-reduced-motion: reduce)').matches};

function muted(){try{return localStorage.getItem(MUTE_KEY)==='1'}catch(e){return false}}
function setMuted(v){try{localStorage.setItem(MUTE_KEY,v?'1':'0')}catch(e){}syncBtn()}

/* 第一次碰螢幕才建立 AudioContext（iPhone 規定），然後才下載音檔 */
function unlock(){
  if(ctx){if(ctx.state==='suspended')ctx.resume();return}
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{ctx=new AC();master=ctx.createGain();master.gain.value=VOL;master.connect(ctx.destination)}catch(e){ctx=null;return}
  load();
}
function load(){
  if(loading||!ctx)return loading;
  loading=Promise.all(MOMENTS.map(function(m){
    buf[m]=[];
    var arr=[];for(var n=1;n<=TAKES;n++)arr.push(n);
    return Promise.all(arr.map(function(n){
      return fetch(BASE+m+'-'+n+'.m4a').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()})
        .then(function(a){return new Promise(function(ok){ctx.decodeAudioData(a,function(b){buf[m][n-1]=b;ok()},function(){ok()})})})
        .catch(function(){});
    }));
  }));
  return loading;
}
function play(m){
  if(muted()||!ctx)return;
  var list=(buf[m]||[]).filter(Boolean);if(!list.length)return;
  if(ctx.state==='suspended')ctx.resume();
  /* 每次隨機挑一個版本、不連續重複，再加一點點音高變化，聽起來像真的敲，不像重播 */
  var i=Math.floor(Math.random()*list.length);if(list.length>1&&i===last[m])i=(i+1)%list.length;last[m]=i;
  try{var s=ctx.createBufferSource();s.buffer=list[i];s.playbackRate.value=1+(Math.random()*.04-.02);s.connect(master);s.start()}catch(e){}
  try{window.dispatchEvent(new CustomEvent('sound:play',{detail:{moment:m,take:i+1,t:performance.now()}}))}catch(e){}
}
window.rdSound={play:play,setMuted:setMuted,get muted(){return muted()}};

document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
document.addEventListener('touchend',unlock,{capture:true,passive:true});

/* ---------- 點擊：在 app.js 重畫之前先看是按到什麼 ---------- */
document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target:null;if(!t)return;
  var ck=t.closest('.ck');
  if(ck){var row=ck.closest('.sr');if(row&&!row.classList.contains('d'))play('toggle');return}
  if(t.closest('.rd-snd'))return;
  if(t.closest('.big,.fin,.ib,nav.tabs a,.tc,.pill,.chips button,.seg button,.wk .dy,.sw button,.rrb,.sf button,.popi'))play('tap');
},true);

/* ---------- 休息時間到：有聲音就用木頭的提示音，靜音就用原本的嗶嗶 ---------- */
var origBeep=window.beep;
if(typeof origBeep==='function'){
  window.beep=function(){
    if(!muted()&&ctx&&(buf.notify||[]).some(Boolean)){play('notify');setTimeout(function(){play('notify')},380)}
    else origBeep();
  };
}


/* ---------- 原本「完成一組」那一列會閃一下綠光：換成黃色 ---------- */
(function(){var A=Element.prototype.animate;if(!A)return;
  Element.prototype.animate=function(k,o){
    try{if(Array.isArray(k)&&k.length&&typeof k[0].boxShadow==='string'&&k[0].boxShadow.indexOf('34 179 122')>=0)
      k=k.map(function(f){return Object.assign({},f,{boxShadow:f.boxShadow.replace(/34 179 122\/[.0-9]+/,function(m){var a=m.split('/')[1];var c=(getComputedStyle(document.documentElement).getPropertyValue('--flash-rgb')||'').trim()||'255 214 10';return c+'/'+(a==='0'?'0':'.2')})})})}catch(e){}
    /* 玻璃水滴變形（圓 50%）換成乾脆的彈出：開 140ms、關 100ms */
    try{if(this.classList&&this.classList.contains('pop')&&Array.isArray(k)&&k.some(function(f){return f.borderRadius==='50%'})){
      var open=k[0].borderRadius==='50%';
      k=open?[{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}]:[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.97)'}];
      o=Object.assign({},o,{duration:open?140:100,easing:open?'cubic-bezier(.2,.9,.3,1)':'ease-in'});}}catch(e){}
    return A.call(this,k,o)};
})();

/* ---------- 畫面變化 ---------- */
var SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path class="w1" d="M15.5 9a4 4 0 0 1 0 6"/><path class="w2" d="M18 6.5a7.5 7.5 0 0 1 0 11"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></g></svg>';
function syncBtn(){
  var b=document.querySelector('.rd-snd');if(!b)return;
  var m=muted();b.classList.toggle('off',m);b.setAttribute('aria-pressed',String(!m));b.setAttribute('aria-label',m?'聲音：關':'聲音：開');
}
function decorate(){
  /* 恢復度圓弧：依百分比標上狀態，CSS 換顏色 */
  document.querySelectorAll('.slide[data-p]').forEach(function(s){
    var p=+s.getAttribute('data-p');var l=p>=100?'ok':p>=60?'mid':'low';
    if(s.getAttribute('data-lvl')!==l)s.setAttribute('data-lvl',l);
    if(s.style.getPropertyValue('--p')!==String(p))s.style.setProperty('--p',String(p)); /* F 版號碼布下面那條進度用 */
  });
  /* 首頁加喇叭鈕 */
  var top=document.querySelector('.top.home');
  if(top&&!top.querySelector('.rd-snd')){
    var b=document.createElement('button');b.type='button';b.className='ib rd-snd';b.innerHTML=SPK;
    b.addEventListener('click',function(e){e.stopPropagation();unlock();var m=!muted();setMuted(m);if(!m)setTimeout(function(){play('toggle')},30)});
    var cal=top.querySelector('[data-go="log"]');top.insertBefore(b,cal||null);syncBtn();
  }
}
function watchToast(nodes){
  for(var i=0;i<nodes.length;i++){var n=nodes[i];
    if(n.nodeType===1&&n.classList&&n.classList.contains('toast')&&/新紀錄/.test(n.textContent||''))play('success');
  }
}
var mo=new MutationObserver(function(recs){
  decorate();
  for(var i=0;i<recs.length;i++)if(recs[i].target===document.body)watchToast(recs[i].addedNodes);
});
function start(){decorate();mo.observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
