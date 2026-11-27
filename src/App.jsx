import React, { useEffect, useRef, useState } from 'react';
import { createAudio } from './audio.js';
import { animateBurst } from './effects.js';

const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const presets=[[10,'10 sn'],[30,'30 sn'],[60,'1 dk'],[300,'5 dk']];
const format=n=>{const s=Math.ceil(Math.max(0,n));return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;};

const bombDesigns = [
  { id: 'classic', label: 'Klasik', symbol: '✦' },
  { id: 'bundle', label: 'Demet' },
  { id: 'grenade', label: 'El Bombası' },
  { id: 'console', label: 'Panel' },
];

function Bomb({ design }) {
  return (
    <div className={`bomb bomb--${design.id}`} aria-hidden="true">
      <div className="shadow" />
      {design.id === 'classic' && <>
        <div className="wick"><span /></div>
        <div className="cap" />
        <div className="sphere"><div className="shine" /><div className="face">{design.symbol}</div></div>
      </>}
      {design.id === 'bundle' && <div className="bundle-body"><span className="bundle-dial" /></div>}
      {design.id === 'grenade' && <>
        <div className="grenade-top"><span /></div>
        <div className="grenade-body" />
      </>}
      {design.id === 'console' && (
        <div className="console-body">
          <span className="console-cables" />
          <span className="console-screen">✦</span>
          <span className="console-keys" />
        </div>
      )}
    </div>
  );
}

export default function App(){
  const [duration,setDuration]=useState(30);
  const [remaining,setRemaining]=useState(30);
  const [phase,setPhase]=useState('idle');
  const [design, setDesign] = useState(bombDesigns[0]);
  const [sound,setSound]=useState(true);
  const [install,setInstall]=useState(null);
  const [draft,setDraft]=useState({minutes:'0',seconds:'30'});
  const deadline=useRef(0), audio=useRef(null), canvas=useRef(null), soundRef=useRef(true);
  const active=phase==='running', urgent=active&&remaining<=5;

  function prepareAudio(){try{audio.current??=createAudio();audio.current?.mute(!soundRef.current);audio.current?.resume().catch(()=>{});}catch{}}
  function choose(value){const n=clamp(Math.round(Number(value))||1,1,3599);setDuration(n);setRemaining(n);setDraft({minutes:String(Math.floor(n/60)),seconds:String(n%60)});setPhase('idle');return n;}
  function draftTotal(){return clamp(Math.floor(Number(draft.minutes)||0),0,59)*60+clamp(Math.floor(Number(draft.seconds)||0),0,59);}
  function updateDraft(key,value){const next={...draft,[key]:value};setDraft(next);const total=clamp(Math.floor(Number(next.minutes)||0),0,59)*60+clamp(Math.floor(Number(next.seconds)||0),0,59);const n=clamp(total,1,3599);setDuration(n);setRemaining(n);setPhase('idle');}
  function start(){if(active)return;const n=choose(draftTotal());prepareAudio();deadline.current=Date.now()+n*1000;setPhase('running');}
  function toggleSound(){const next=!soundRef.current;soundRef.current=next;setSound(next);audio.current?.mute(!next);if(next)prepareAudio();}

  useEffect(()=>{
    if(phase!=='running')return;
    let lastTick=-Infinity, finished=false, lock=null, disposed=false, requesting=false;
    async function wake(){
      if(disposed||finished||requesting||lock||document.hidden||!navigator.wakeLock)return;
      requesting=true;
      try{const next=await navigator.wakeLock.request('screen');if(disposed||finished){await next.release();return;}lock=next;next.addEventListener('release',()=>{if(lock===next)lock=null;});}catch{}finally{requesting=false;}
    }
    function update(){
      if(finished||disposed)return;
      const left=Math.max(0,(deadline.current-Date.now())/1000);setRemaining(left);
      if(left===0){finished=true;if(soundRef.current)audio.current?.boom();setPhase('done');return;}
      const now=performance.now(), interval=left<=5?210:Math.max(450,900-250*(1-left/duration));
      if(now-lastTick>=interval){if(soundRef.current)audio.current?.tick(left<=5);lastTick=now;}
    }
    function visible(){if(!document.hidden){update();wake();}}
    update();wake();const timer=setInterval(update,50);document.addEventListener('visibilitychange',visible);
    return ()=>{disposed=true;clearInterval(timer);document.removeEventListener('visibilitychange',visible);lock?.release().catch(()=>{});};
  },[phase,duration]);

  useEffect(()=>{if(phase==='done'&&canvas.current)return animateBurst(canvas.current);},[phase]);
  useEffect(()=>{
    function available(e){e.preventDefault();setInstall(e);}
    function installed(){setInstall(null);}
    window.addEventListener('beforeinstallprompt',available);window.addEventListener('appinstalled',installed);
    return ()=>{window.removeEventListener('beforeinstallprompt',available);window.removeEventListener('appinstalled',installed);audio.current?.close().catch(()=>{});audio.current=null;};
  },[]);
  const status=phase==='done'?'SÜRE DOLDU':urgent?'SON SANİYELER':active?'GERİ SAYIM':'HAZIR';
  const message=phase==='done'?'BOOM! Tekrar başlatabilirsin.':urgent?'Geri sayım bitiyor!':active?'Sayaç çalışıyor.':'Süreyi seç, geri sayımı başlat.';
  return <main id="app" className={`${active?'running':''} ${urgent?'urgent':''} ${phase==='done'?'exploded':''}`}>
    <header><div className="brand"><span className="mark">✹</span> BOOM<span className="accent">.</span><small> / TIMER</small></div><button className="sound" aria-pressed={sound} onClick={toggleSound}>♪ Ses {sound?'açık':'kapalı'}</button></header>
    <section className="arena"><canvas id="fx" ref={canvas} aria-hidden="true"/><div className="scan"/><div className="status"><i/>{status}</div><Bomb design={design}/><div className="boom" aria-hidden="true">BOOM<span>!</span></div><div className="clock" role="timer" aria-label={`Kalan süre ${format(remaining)}`}>{format(remaining)}</div><div className="track"><div style={{width:`${100*clamp(remaining/duration,0,1)}%`}}/></div><p aria-live="polite">{message}</p></section>
    <fieldset className="design-picker" disabled={active}>
      <legend>BOMBA TASARIMI</legend>
      <div className="presets">
        {bombDesigns.map(option => (
          <button key={option.id} type="button" className={design.id === option.id ? 'selected' : ''}
            aria-pressed={design.id === option.id} onClick={() => { setDesign(option); setPhase('idle'); setRemaining(duration); }}>
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
    <section className="controls"><div className="section-label">SÜREYİ AYARLA <span>DAKİKA : SANİYE</span></div><div className="time-inputs"><button disabled={active} onClick={()=>choose(duration-5)} aria-label="5 saniye azalt">−</button><div><label htmlFor="minutes" className="sr">Dakika</label><input id="minutes" type="number" min="0" max="59" inputMode="numeric" value={draft.minutes} disabled={active} onChange={e=>updateDraft('minutes',e.target.value)} onBlur={()=>choose(draftTotal())}/><b>:</b><label htmlFor="seconds" className="sr">Saniye</label><input id="seconds" type="number" min="0" max="59" inputMode="numeric" value={draft.seconds} disabled={active} onChange={e=>updateDraft('seconds',e.target.value)} onBlur={()=>choose(draftTotal())}/></div><button disabled={active} onClick={()=>choose(duration+5)} aria-label="5 saniye artır">+</button></div>
    <div className="presets">{presets.map(([n,label])=><button key={n} disabled={active} className={duration===n?'selected':''} aria-pressed={duration===n} onClick={()=>choose(n)}>{label}</button>)}</div><button className="primary" disabled={active} onClick={start}>{active?'GERİ SAYIM SÜRÜYOR':phase==='done'?'▶ TEKRAR BAŞLAT':'▶ BAŞLAT'}</button><button className="reset" onClick={()=>choose(duration)}>↻ SIFIRLA</button>{install&&<button className="install" onClick={async()=>{const event=install;setInstall(null);try{await event.prompt();}catch{}}}>↓ UYGULAMAYI YÜKLE</button>}</section>
    <footer>OYUN TARZI SAYAÇ <span>•</span> EKRANI AÇIK TUT</footer>
  </main>;
}
