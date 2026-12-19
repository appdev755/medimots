import {useState,useEffect,useRef} from 'react'
import {MODES} from './data.js'
import {sfx,music} from './sound.js'
import {ADS,showRewarded,initAds} from './ads.js'
const KEY='medimots_v2'
const COST={hormones:0,maladies:0,signes:30,symptomes:40,urgences:60,expressions:20,revision:80}
const T={fr:{slogan:'Une image, un mot, un savoir pour la vie.',themes:'Choisis un thème',ok:'Bravo !',ko:'Ce n’est pas ça, essaie encore.',next:'Continuer',poor:'Pièces insuffisantes',done:'terminés',pay:'Débloquer',lvl:'Niveau',privBtn:'Politique de confidentialité',privTitle:'Politique de confidentialité',priv:[['Données sur ton appareil.','Ta progression, tes pièces, les thèmes débloqués, la langue et les réglages son sont enregistrés uniquement dans ton navigateur. Nous ne les recevons pas. Tu peux les effacer en supprimant les données du site dans ton navigateur.'],['Pas de compte.','Le jeu ne te demande ni nom, ni e-mail, ni mot de passe.'],['Publicités.','Le jeu peut afficher des publicités avec Google AdSense. Google et ses partenaires peuvent utiliser des cookies ou des identifiants pour diffuser et mesurer les annonces, personnalisées ou non selon ton consentement et tes réglages. Plus d’informations : policies.google.com/technologies/ads. Gérer tes préférences : adssettings.google.com. Les vidéos publicitaires sont toujours facultatives et servent seulement à gagner des pièces dans le jeu.'],['Public.','Le jeu s’adresse aux étudiants, aux professionnels de santé et aux adultes curieux. Il n’est pas destiné aux jeunes enfants.'],['Hébergement.','Le site est hébergé par GitHub Pages, qui peut enregistrer des données techniques de connexion selon sa propre politique.'],['Contenu médical.','Les explications sont pédagogiques. Elles ne remplacent ni un avis médical ni les protocoles officiels.'],['Contact.','Pour toute question : Peon910@gmail.com.'],['Mises à jour.','Cette politique peut évoluer. Dernière mise à jour : 18 décembre 2026.']],start:'Touche pour commencer',splash:'Ce jeu est fait pour ta connaissance, pas pour tricher. Cherche, réfléchis, apprends : chaque réponse trouvée seul fait de toi un(e) meilleur(e) soignant(e).',novid:'Vidéo indisponible pour le moment.',info:['MEDIMOTS est un jeu éducatif pour apprendre le vocabulaire médical : maladies, hormones, signes, symptômes, urgences et expressions médicales.','Comment jouer : lis l’indice et place les lettres dans les cases. Bonne réponse = +5 pièces.','Aides : une lettre coûte 50 pièces, la réponse 100. Les thèmes verrouillés se débloquent avec des pièces.','Les explications sont pédagogiques : elles ne remplacent ni un avis médical ni les protocoles officiels.','Publicités : le jeu peut afficher des publicités (Google AdSense), personnalisées selon ton consentement. Regarder une vidéo est toujours facultatif et sert seulement à gagner des pièces dans le jeu.','Ta progression est enregistrée sur cet appareil. Version 0.2']},
en:{slogan:'One image, one word, knowledge for life.',themes:'Choose a theme',ok:'Well done!',ko:'Not it, try again.',next:'Continue',poor:'Not enough coins',done:'done',pay:'Unlock',lvl:'Level',privBtn:'Privacy policy',privTitle:'Privacy policy',priv:[['Data on your device.','Your progress, coins, unlocked themes, language and sound settings are stored only in your browser. We do not receive them. You can erase them by clearing the site data in your browser.'],['No account.','The game does not ask for your name, e-mail or password.'],['Ads.','The game may show ads through Google AdSense. Google and its partners may use cookies or identifiers to serve and measure ads, personalised or not depending on your consent and settings. More information: policies.google.com/technologies/ads. Manage your preferences: adssettings.google.com. Video ads are always optional and only earn coins in the game.'],['Audience.','The game is for students, health professionals and curious adults. It is not intended for young children.'],['Hosting.','The site is hosted on GitHub Pages, which may log technical connection data under its own policy.'],['Medical content.','Explanations are educational. They do not replace medical advice or official protocols.'],['Contact.','For any question: Peon910@gmail.com.'],['Updates.','This policy may change. Last updated: December 18, 2026.']],start:'Tap to start',splash:'This game is for your knowledge, not for cheating. Search, think, learn: every answer you find on your own makes you a better caregiver.',novid:'Video not available right now.',info:['MEDIMOTS is an educational game to learn medical vocabulary: diseases, hormones, signs, symptoms, emergencies and medical terms.','How to play: read the clue and place the letters in the boxes. Correct answer = +5 coins.','Help: a letter costs 50 coins, the answer 100. Locked themes are unlocked with coins.','Explanations are educational: they do not replace medical advice or official protocols.','Ads: the game may show ads (Google AdSense), personalised according to your consent. Watching a video is always optional and only earns coins in the game.','Your progress is saved on this device. Version 0.2']}}
export const norm=s=>s.toLowerCase().replace(/œ/g,'oe').replace(/β/g,'b').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')
const BADGES=[[1,'🥉'],[5,'🥈'],[10,'🥇'],[20,'🏆']]
const tot=s=>Object.entries(s.done).filter(([k])=>k!=='revision').reduce((n,[,v])=>n+v.length,0)
const shuf=a=>[...a].sort(()=>Math.random()-.5)
const D={lang:'fr',coins:0,score:0,done:{},unlocked:[],played:0,sfx:true,music:true}
const load=()=>{try{return{...D,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return{...D}}}
const Ad=()=><div className="ad">{ADS.label}</div>
export default function App(){
 const [s,setS]=useState(load),[scr,setScr]=useState('splash'),[mode,setMode]=useState(null),[lv,setLv]=useState(0),[msg,setMsg]=useState(''),[inter,setInter]=useState(false)
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}},[s])
 const mref=useRef(s.music);mref.current=s.music
 useEffect(()=>{initAds();ADS.onBefore=()=>music(false);ADS.onAfter=()=>{if(mref.current)music(true)}},[])
 useEffect(()=>{if(!s.music)music(false)},[s.music])
 const t=T[s.lang],L=s.lang,snd=n=>s.sfx&&sfx(n)
 const bonus=async()=>{if(await showRewarded()){setS(p=>({...p,coins:p.coins+10}));snd('coin');setMsg('')}else setMsg(t.novid)}
 const Bonus=()=><button aria-label="Vidéo pièces" onClick={bonus}>🎬 +10</button>
 const open=k=>{setMsg('');if(!COST[k]||s.unlocked.includes(k)){snd('tap')}
  else if(s.coins>=COST[k]){snd('coin');setS(p=>({...p,coins:p.coins-COST[k],unlocked:[...p.unlocked,k]}))}
  else{snd('ko');setMsg(`${t.poor} (${COST[k]})`);return}
  setMode(k);setScr('levels')}
 return <div className="app">{scr!=='splash'&&<header>{scr!=='home'?<button aria-label="Accueil" onClick={()=>{setScr('home');setMsg('')}}>🏠</button>:<span/>}
  {scr!=='game'?<span className="pill">🌟 {s.coins}</span>:<span/>}<div className="bar"><button aria-label="Son" onClick={()=>setS({...s,sfx:!s.sfx})}>{s.sfx?'🔊':'🔇'}</button>
  <button aria-label="Musique" onClick={()=>{music(!s.music);setS({...s,music:!s.music})}}>{s.music?'🎵':'🚫'}</button>
  <button onClick={()=>setS({...s,lang:L==='fr'?'en':'fr'})}>{L==='fr'?'EN':'FR'}</button></div></header>}
  {scr==='splash'&&<button className="splash" aria-label="Commencer" onClick={()=>{snd('tap');if(s.music)music(true);setScr('home')}}><img src="./icon.svg" alt="MEDIMOTS"/><h1>MEDI<b>MOTS</b></h1><p>{t.splash}</p><small>{t.start}</small></button>}
  {scr==='home'&&<main className="home"><div className="logo">{[...'MEDIMOTS'].map((c,i)=><span key={i} className="t">{c}</span>)}</div><p className="slogan">{t.slogan}</p>
   <p data-testid="badges" className="badges">{BADGES.filter(([n])=>tot(s)>=n).map(([,b])=>b).join(' ')}</p>
   <button className="play" aria-label="Jouer" onClick={()=>{snd('tap');setMsg('');if(s.music)music(true);setScr('themes')}}>▶</button><button aria-label="Info" onClick={()=>setScr('info')}>ℹ️ Info</button><Bonus/><p className="msg">{msg}</p><Ad/></main>}
  {scr==='info'&&<main className="info"><h2>MEDIMOTS</h2>{t.info.map((x,i)=><p key={i}>{x}</p>)}<button onClick={()=>setScr('privacy')}>🔒 {t.privBtn}</button></main>}
  {scr==='privacy'&&<main className="info"><button onClick={()=>setScr('info')}>←</button><h2>{t.privTitle}</h2>{t.priv.map(([h,p],i)=><p key={i}><b>{h}</b> {p}</p>)}</main>}
  {scr==='themes'&&<main><h2>{t.themes}</h2><Bonus/><p className="msg">{msg}</p><div className="grid">{Object.entries(MODES).map(([k,m])=>{const lock=COST[k]&&!s.unlocked.includes(k)
   return <button key={k} className="card" onClick={()=>open(k)}><span>{m.icon}</span><b>{m[L]}</b><small>{lock?`🔒 ${COST[k]} (${t.pay})`:`${(s.done[k]||[]).length}/${m.levels.length} ${t.done}`}</small></button>})}</div><Ad/></main>}
  {scr==='levels'&&<main><button onClick={()=>setScr('themes')}>←</button><h2>{MODES[mode][L]}</h2><div className="grid lv">{MODES[mode].levels.map((_,i)=>{const d=s.done[mode]||[],o=i===0||d.includes(i-1)||d.includes(i)
   return <button key={i} disabled={!o} className={d.includes(i)?'card ok':'card'} onClick={()=>{setLv(i);setScr('game')}}>{o?i+1:'🔒'}{d.includes(i)&&' ✓'}</button>})}</div><Ad/></main>}
  {scr==='game'&&<Game key={mode+lv} mode={mode} i={lv} s={s} setS={setS} t={t} L={L} snd={snd} exit={()=>setScr('levels')} next={()=>{setS(p=>({...p,played:(p.played||0)+1}));if(((s.played||0)+1)%ADS.everyLevels===0){if(ADS.provider&&ADS.provider.showInterstitial)ADS.provider.showInterstitial();else setInter(true)};if(lv+1<MODES[mode].levels.length)setLv(lv+1);else setScr('levels')}}/>}
 {inter&&<div className="over"><div className="ad big">{ADS.label}</div><button className="primary" onClick={()=>setInter(false)}>Fermer</button></div>}
 </div>}
function Game({mode,i,s,setS,t,L,snd,exit,next}){
 const q=MODES[mode].levels[i],target=norm(q.a[0]),ok=q.a.map(norm)
 const [val,setVal]=useState(''),[res,setRes]=useState(null),[err,setErr]=useState(false),[msg,setMsg]=useState(''),[full,setFull]=useState(false),[dbl,setDbl]=useState(false),[vm,setVm]=useState('')
 const [tiles,setTiles]=useState(()=>shuf([...target,...shuf('aeilnorstu'.split('')).slice(0,4)]))
 const cnt={};for(const c of val)cnt[c]=(cnt[c]||0)+1
 const used=tiles.map(c=>cnt[c]>0?(cnt[c]--,true):false)
 const win=(f)=>{const first=!(s.done[mode]||[]).includes(i),g=first&&!f?5:0;snd('ok');setRes(g)
  setS(p=>({...p,coins:p.coins+g,score:p.score+(first&&!f?10:0),done:{...p.done,[mode]:[...new Set([...(p.done[mode]||[]),i])]}}))}
 const check=(v,f)=>{if(ok.includes(norm(v)))win(f);else{setErr(true);snd('ko');setMsg(t.ko)}}
 const put=c=>{if(res!==null||val.length>=target.length)return;const nv=val+c;setVal(nv);setMsg('');setErr(false);snd('tap');if(nv.length===target.length)check(nv,full)}
 const del=k=>{if(res!==null)return;setVal(val.slice(0,k)+val.slice(k+1));setErr(false);setMsg('')}
 const pay=c=>{if(s.coins<c){setMsg(t.poor);snd('ko');return false}setS(p=>({...p,coins:p.coins-c}));snd('coin');return true}
 const letter=(free)=>{if(res!==null)return;let k=0;const n=norm(val);while(k<n.length&&n[k]===target[k])k++;if(k<target.length&&(free===true||pay(50))){const v=target.slice(0,k+1);setVal(v);setErr(false);setMsg('');if(v.length===target.length){setFull(true);check(v,true)}}}
 const vid=async f=>{if(await showRewarded())f();else setMsg(t.novid)}
 const dbtn=async()=>{if(await showRewarded()){setDbl(true);setVm('');setS(p=>({...p,coins:p.coins+res}));snd('coin')}else setVm(t.novid)}
 const all=()=>{if(res===null&&pay(100)){setFull(true);setVal(target);setErr(false);setMsg('');check(target,true)}}
 useEffect(()=>{const h=e=>{if(e.key==='Backspace')del(val.length-1);else if(/^[a-z0-9]$/i.test(e.key)){const c=e.key.toLowerCase();if(tiles.some((x,j)=>x===c&&!used[j]))put(c)}};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h)})
 return <main className="game"><div className="gbar"><button onClick={exit}>←</button><b>{t.lvl} {i+1}</b><span className="pill">🌟 {s.coins}</span></div>
  <div className="pic"><span>{MODES[mode].icon}</span><p>{q.h[L]}</p></div>
  <div className="tools"><button aria-label="Effacer" onClick={()=>del(val.length-1)}>↶</button><button aria-label="Lettre (50)" onClick={()=>letter()}>💡 50</button>
   <button aria-label="Mélanger" onClick={()=>setTiles(shuf(tiles))}>🔀</button><button aria-label="Réponse (100)" onClick={all}>👁 100</button></div>
  <div className="tools"><button aria-label="Vidéo lettre" onClick={()=>vid(()=>letter(true))}>🎬 💡</button></div>
  <div className="slots">{[...target].map((_,j)=><button key={j} className={'slot'+(err?' bad':'')} onClick={()=>val[j]&&del(j)}>{val[j]?val[j].toUpperCase():''}</button>)}</div>
  <p className="msg">{msg}</p>
  <div className="tiles">{tiles.map((c,j)=><button key={j} disabled={used[j]} className="tile" onClick={()=>put(c)}>{c.toUpperCase()}</button>)}</div>
  {res!==null&&<div className="over"><h2>{t.ok}</h2>{res>0&&<div className="gain">+{res} pièces</div>}<p>{q.e[L]}</p>{res>0&&!dbl&&<button onClick={dbtn}>🎬 Doubler (+{res})</button>}<p className="msg">{vm}</p><button className="primary" onClick={next}>{t.next} ▶</button><Ad/></div>}</main>}
