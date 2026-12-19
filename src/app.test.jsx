import {render,screen,fireEvent,cleanup,waitFor} from '@testing-library/react'
import App,{norm} from './App.jsx'
import {MODES} from './data.js'
import {ADS,initAds} from './ads.js'
const KEY='medimots_v2',ALL=Object.keys(MODES)
beforeEach(()=>localStorage.clear());afterEach(()=>{cleanup();ADS.provider=null;ADS.client='';document.querySelectorAll('script[src*="adsbygoogle"]').forEach(e=>e.remove())})
const mount=()=>{render(<App/>);fireEvent.click(screen.getByRole('button',{name:'Commencer'}))}
const btn=n=>screen.getByRole('button',{name:n})
const coins=()=>document.querySelector('.pill').textContent
const save=o=>localStorage.setItem(KEY,JSON.stringify(o))
const type=w=>[...norm(w)].forEach(key=>fireEvent.keyDown(window,{key}))
const open=(m,l=1)=>{fireEvent.click(btn('Jouer'));fireEvent.click(btn(new RegExp(m)));fireEvent.click(btn(new RegExp('^'+l+'( ✓)?$')))}
test('normalisation',()=>{expect(norm('β-hCG')).toBe('bhcg');expect(norm('Ghréline')).toBe('ghreline');expect(norm('œdème')).toBe('oedeme')})
test('données FR/EN',()=>{for(const m of Object.values(MODES))for(const q of m.levels){expect(q.a.length).toBeGreaterThan(0);for(const l of ['fr','en']){expect(q.h[l].length).toBeGreaterThan(5);expect(q.e[l].length).toBeGreaterThan(5)}}})
test('accueil puis 6 thèmes',()=>{mount();expect(screen.getByText(/une image/i)).toBeTruthy();fireEvent.click(btn('Jouer'));for(const n of ['Hormones','Maladies','Expressions','Signes cliniques','Symptômes','Urgences','Révision'])expect(btn(new RegExp(n))).toBeTruthy()})
test('bonne réponse: +5, explication, sauvegarde',()=>{mount();open('Hormones');type('dopamine');expect(screen.getByText(/Bravo/)).toBeTruthy();expect(screen.getByText(/\+5 pièces/)).toBeTruthy();expect(coins()).toContain('5');expect(JSON.parse(localStorage.getItem(KEY)).coins).toBe(5)})
test('mauvaise réponse: erreur, aucune pièce',()=>{mount();open('Hormones');type('dopamien');expect(screen.getByText(/pas ça/)).toBeTruthy();expect(coins()).toContain('0')})
test('hCG',()=>{save({done:{hormones:[0]}});mount();open('Hormones',2);type('hCG');expect(screen.getByText(/Bravo/)).toBeTruthy()})
test('thème verrouillé: refus puis achat',()=>{mount();fireEvent.click(btn('Jouer'));fireEvent.click(btn(/Signes cliniques/));expect(screen.getByText(/insuffisantes/)).toBeTruthy();cleanup();save({coins:30});mount();fireEvent.click(btn('Jouer'));fireEvent.click(btn(/Signes cliniques/));expect(btn('1')).toBeTruthy();expect(coins()).toContain('0');expect(JSON.parse(localStorage.getItem(KEY)).unlocked).toContain('signes')})
test('aides: refus sans pièces',()=>{mount();open('Hormones');fireEvent.click(btn(/Lettre/));expect(screen.getByText(/insuffisantes/)).toBeTruthy();fireEvent.click(btn(/Réponse/));expect(coins()).toContain('0')})
test('aides avec pièces: lettre 50, réponse 100 sans gain',()=>{save({coins:160});mount();open('Hormones');fireEvent.click(btn(/Lettre/));expect(coins()).toContain('110');fireEvent.click(btn(/Réponse/));expect(coins()).toContain('10');expect(screen.getByText(/Bravo/)).toBeTruthy();expect(screen.queryByText(/\+5/)).toBeNull()})
test('effacer et mélanger',()=>{mount();open('Hormones');type('d');fireEvent.click(btn('Effacer'));fireEvent.click(btn('Mélanger'));expect(screen.queryByText(/Bravo/)).toBeNull()})
test('rejouer ne redonne pas de pièces',()=>{save({done:{hormones:[0]},coins:5});mount();open('Hormones');type('dopamine');expect(coins()).toContain('5');expect(screen.queryByText(/\+5/)).toBeNull()})
test('tous les niveaux jouables, sauvegarde et badges',()=>{for(const [k,m] of Object.entries(MODES)){localStorage.clear();save({unlocked:ALL});mount();fireEvent.click(btn('Jouer'));fireEvent.click(btn(new RegExp(m.fr)));fireEvent.click(btn('1'));m.levels.forEach(q=>{type(q.a[0]);expect(screen.getByText(/Bravo/)).toBeTruthy();fireEvent.click(btn(/Continuer/))});expect(JSON.parse(localStorage.getItem(KEY)).done[k].length).toBe(m.levels.length);cleanup()}
 localStorage.clear();mount();open('Hormones');type('dopamine');cleanup();mount();fireEvent.click(btn('Jouer'));expect(coins()).toContain('5');fireEvent.click(btn('Accueil'));expect(screen.getByTestId('badges').textContent).toContain('🥉')})
test('langue EN et sons coupables',()=>{mount();fireEvent.click(btn('EN'));expect(screen.getByText(/knowledge for life/)).toBeTruthy();fireEvent.click(btn('Son'));fireEvent.click(btn('Musique'));expect(JSON.parse(localStorage.getItem(KEY)).sfx).toBe(false)})
test('sauvegarde corrompue: pas d’écran blanc',()=>{localStorage.setItem(KEY,'{oops');mount();expect(btn('Jouer')).toBeTruthy()})

test('info, espace pub, niveau et pièces pendant le jeu',()=>{mount();fireEvent.click(btn('Info'));expect(screen.getByText(/jeu éducatif/)).toBeTruthy();fireEvent.click(btn('Accueil'));fireEvent.click(btn('Jouer'));expect(screen.getByText('Espace publicitaire')).toBeTruthy();fireEvent.click(btn(/Hormones/));fireEvent.click(btn('1'));expect(screen.getByText('Niveau 1')).toBeTruthy();expect(coins()).toContain('0')})
test('contenu: 20+ maladies et thème expressions',()=>{expect(MODES.maladies.levels.length).toBeGreaterThanOrEqual(30);expect(MODES.expressions.levels.length).toBeGreaterThanOrEqual(20);const r=MODES.expressions.levels[0];expect(norm(r.a[0])).toBe('asthenie')})

test('vidéo sans régie réelle: aucune récompense',async()=>{mount();open('Hormones');type('dopamine');fireEvent.click(btn(/Doubler/));expect(await screen.findByText(/indisponible/)).toBeTruthy();expect(coins()).toContain('5');})
test('bonus +10: accueil et thèmes seulement, pas en jeu',async()=>{ADS.provider={showRewarded:async()=>true};mount();fireEvent.click(btn('Vidéo pièces'));await waitFor(()=>expect(coins()).toContain('10'));fireEvent.click(btn('Jouer'));fireEvent.click(btn('Vidéo pièces'));await waitFor(()=>expect(coins()).toContain('20'));fireEvent.click(btn(/Hormones/));fireEvent.click(btn('1'));expect(screen.queryByRole('button',{name:'Vidéo pièces'})).toBeNull();expect(btn('Vidéo lettre')).toBeTruthy()})
test('bonus +10 sans régie: aucune pièce',async()=>{mount();fireEvent.click(btn('Vidéo pièces'));expect(await screen.findByText(/indisponible/)).toBeTruthy();expect(coins()).toContain('0')})
test('vidéo lettre en jeu: lettre gratuite sans débit',async()=>{ADS.provider={showRewarded:async()=>true};save({coins:7});mount();open('Hormones');fireEvent.click(btn('Vidéo lettre'));await waitFor(()=>expect(document.querySelectorAll('.slot')[0].textContent).toBe('D'));expect(coins()).toContain('7')})
test('vidéo confirmée: doubler après un niveau',async()=>{ADS.provider={showRewarded:async()=>true};mount();open('Hormones');type('dopamine');fireEvent.click(btn(/Doubler/));await waitFor(()=>expect(coins()).toContain('10'));expect(screen.queryByRole('button',{name:/Doubler/})).toBeNull()})
test('pub interstitielle tous les 3 niveaux',()=>{save({unlocked:ALL});mount();open('Hormones');for(let i=0;i<3;i++){expect(screen.queryByRole('button',{name:'Fermer'})).toBeNull();type(MODES.hormones.levels[i].a[0]);fireEvent.click(btn(/Continuer/))};fireEvent.click(btn('Fermer'));expect(screen.queryByRole('button',{name:'Fermer'})).toBeNull()})
test('espace pub sur l’accueil et nouvelles données',()=>{mount();expect(screen.getByText('Espace publicitaire')).toBeTruthy();expect(MODES.hormones.levels.length).toBeGreaterThanOrEqual(26);expect(MODES.signes.levels.length).toBeGreaterThanOrEqual(15);expect(MODES.symptomes.levels.length).toBeGreaterThanOrEqual(15);const all=Object.values(MODES.maladies.levels).map(l=>l.a[0]);expect(all.map(norm)).toContain('ulcere');expect(all.map(norm)).toContain('typhoide')})

test('écran d’ouverture: logo, message anti-triche, puis accueil',()=>{render(<App/>);expect(screen.getByAltText('MEDIMOTS')).toBeTruthy();expect(screen.getByText(/pas pour tricher/)).toBeTruthy();expect(screen.queryByRole('button',{name:'Jouer'})).toBeNull();fireEvent.click(btn('Commencer'));expect(btn('Jouer')).toBeTruthy();expect(screen.queryByText(/pas pour tricher/)).toBeNull()})

test('AdSense: pas d’initialisation sans identifiant',()=>{initAds();expect(ADS.provider).toBeNull();expect(document.querySelector('script[src*="adsbygoogle"]')).toBeNull()})
test('AdSense: récompense seulement si la pub est vue jusqu’au bout',async()=>{ADS.client='ca-pub-test';ADS.test=true;initAds();const s=document.querySelector('script[src*="adsbygoogle"]');expect(s.src).toContain('client=ca-pub-test');expect(s.getAttribute('data-adbreak-test')).toBe('on')
 window.adBreak=o=>{o.beforeReward(()=>{o.beforeAd();o.adViewed();o.afterAd();o.adBreakDone({})})};expect(await ADS.provider.showRewarded()).toBe(true)
 window.adBreak=o=>{o.beforeReward(()=>{o.beforeAd();o.adDismissed();o.afterAd();o.adBreakDone({})})};expect(await ADS.provider.showRewarded()).toBe(false)
 window.adBreak=o=>{o.adBreakDone({})};expect(await ADS.provider.showRewarded()).toBe(false)})
test('AdSense: interstitielle réelle à la place de l’écran de remplacement',()=>{let called=0;ADS.provider={showRewarded:async()=>false,showInterstitial:()=>{called++}};save({unlocked:ALL});mount();open('Hormones');for(let i=0;i<3;i++){type(MODES.hormones.levels[i].a[0]);fireEvent.click(btn(/Continuer/))};expect(called).toBe(1);expect(screen.queryByRole('button',{name:'Fermer'})).toBeNull()})

test('politique de confidentialité: depuis Info, avec contact',()=>{mount();fireEvent.click(btn('Info'));fireEvent.click(btn(/Politique de confidentialité/));expect(screen.getByText(/Peon910@gmail.com/)).toBeTruthy();expect(screen.getByText(/Google AdSense/)).toBeTruthy()})
