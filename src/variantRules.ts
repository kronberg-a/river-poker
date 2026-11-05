import {RULES,type RulePage} from './rules';
import {variantInfo} from './gameVariants';
export function gameRules(kind:string,id='default'):RulePage{
 const base=RULES[kind],v=variantInfo(kind,id);if(!v||v.id==='default')return base;
 let sections=base.sections.map(s=>({...s}));
 const remove=(...titles:string[])=>{sections=sections.filter(s=>!titles.includes(s.title))};
 const replace=(from:string,to:string)=>{sections=sections.map(s=>({...s,text:s.text.replaceAll(from,to)}))};
 if(kind==='holdem')remove('No-limit wagers','Table conventions');
 if(kind==='omaha'){
  remove('Pot-limit wagers','Table conventions');replace('This standalone table is Omaha High: the best high hand takes the pot.','High/low settlement follows the selected variant above.');
  if(['five','bigo'].includes(id)){replace('four private','five private');replace('four private','five private');}
 }
 if(kind==='draw'){remove('Table conventions');replace('No-limit minimums and raises follow Hold’em.','Fixed-limit bets are20 before and40 after the draw, capped at one bet plus three raises.');}
 if(kind==='stud'){
  if(id==='razz'){replace('lowest exposed card','highest exposed card (ace low)');replace('clubs, diamonds, hearts, then spades from lowest to highest','spades, hearts, diamonds, then clubs from highest to lowest');replace('strongest exposed poker hand','lowest exposed ace-to-five hand');}
  remove('Winning, ties & all-ins');
  sections.push({title:'Showdown and side pots',text:id==='razz'?'Use the lowest five of seven, with aces low and no straight/flush penalty. Identical low hands split each eligible pot; side pots protect all-in contributions.':'High and qualifying eight-or-better low divide each eligible pot. An odd split chip goes to high; tied hands divide their half. A player may win both halves. Side pots protect all-in contributions.'});
 }
 if(kind==='horse'){remove('The rotation');if(id==='hose')sections=sections.filter(s=>!s.title.startsWith('R —'));}
 if(kind==='shortdeck')replace('Straight beats three of a kind.','Three of a kind beats a straight.');
 if(kind==='blackjack'){
  remove('Cards and the deal','Actions and splits','Dealer and payouts');sections.unshift({title:'Card values and settlement',text:'Cards2–10 count their number, faces10, ace1 or11. Busts lose. Equal surviving totals push. An unsplit two-card21 beats other21s and pays3:2; split21 pays1:1. Wagers2 or more whole chips; fractional payouts retained. Split only once; split aces receive one card and stand.'});
 }
 if(kind==='baccarat')remove('Settlement');
 if(kind==='paigow')remove('House way and comparison');
 if(kind==='threecard'){
  remove('Decision and ranks','Qualification and payout');sections.push({title:'Three-card ranking',text:'Straight flush, trips, straight, flush, pair, high card. A-2-3 is lowest straight and Q-K-A highest. There are no betting decisions in Pair Plus only.'});
 }
 if(kind==='seka')replace('The 7♣ can substitute to maximize this score.','There are no wild cards;7♣ counts as an ordinary seven.');
 if(kind==='bura'){replace('A 36-card deck','A 32-card deck');replace('A,10,K,Q,J,9,8,7,6','A,10,K,Q,J,9,8,7');}
 if(kind==='thousand'){
  replace('steps of5','steps of10');replace('After winning a trick, leading','On any trick, including the first, leading');remove('Scoring and barrel');
  sections.push({title:'Polish scoring',text:'Declarer scores the contract if reached exactly or exceeded, otherwise subtracts it. Defenders add captured plus marriage points rounded to10, with5 rounded up. At900+ defenders score nothing until a failed own bid drops them below900. First1000 wins; the three-seat match stake is10 each, winner receives30. No barrel, bolts, bombs, blind bids or golden set.'});
 }
 if(kind==='preferans'){
  remove('Pool, mountain, whists','Passout and session settlement');replace('with a sole whister earning both defenders’ trick credits','with gentleman whist sharing defensive credits after a failed contract');
  sections.push({title:'Leningrad score sheet',text:'Contract values6–10 are2,4,6,8,10; misere10. Pool gains contract value on success. Declarer pays twice that value per missing trick (misere: per trick taken) to mountain. Whists pay double value per defended trick and per declarer undertrick. If a sole whister’s declarer fails, share the defended-trick payment equally between defenders. Required tricks4/2/1/1/0; responsibility is half the standard mountain cost before doubling. In two-whister6/7, split obligation equally; second whister owns the one-trick obligation on8/9. All-pass keeps the two kitty-suit leads and first-seat leads on tricks1–3. Mountain is twice (tricks minus minimum); zero tricks instead earns−2 mountain. Settlement uses10×(2×pool−mountain), centers over three players, then adds net whists. Combined pool48 ends the match.'});
 }
 return{...base,title:`${base.title} · ${v.name}`,subtitle:v.summary,sections:[{title:'Selected variant',text:v.rules},...sections],sources:[{label:`${v.name} reference`,url:v.source},...base.sources]};
}
