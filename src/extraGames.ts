import type {SideKind} from './chiplessTypes';
import type {Variant} from './engine';
import type {CasinoKind} from './casino';
import type {TrickKind} from './tricks';
export type ExtraKind=CasinoKind|TrickKind|'seka';
export type ClubKind=Variant|'blackjack'|ExtraKind|SideKind;
export const EXTRA_MODES:{id:ExtraKind|'shortdeck',title:string,tag:string,desc:string,suit:string}[]=[
 {id:'seka',title:'Seka · Сека',tag:'THREE-CARD DUEL',desc:'Same-suit points, wagers and swara.',suit:'♣'},
 {id:'preferans',title:'Preferans · Преферанс',tag:'BID & TAKE TRICKS',desc:'Contracts, misere and closed whist.',suit:'♠'},
 {id:'ochko',title:'Ochko · Очко',tag:'RUSSIAN 21',desc:'A 36-card game against the banker.',suit:'21'},
 {id:'bura',title:'Bura · Бура',tag:'CAPTURE & CLAIM',desc:'Lead a suit. Capture 31. Claim it.',suit:'♦'},
 {id:'kozel',title:'Kozel · Козёл',tag:'PARTNERSHIP',desc:'Four seats. Fixed trumps. Two teams.',suit:'♣'},
 {id:'thousand',title:'1000 · Тысяча',tag:'AUCTION & MARRIAGE',desc:'Bid, declare marriages, race to 1000.',suit:'♥'},
 {id:'stoss',title:'Stoss · Штосс',tag:'BANK OR PLAYER',desc:'Choose a rank and follow the deal.',suit:'♠'},
 {id:'shortdeck',title:'Short Deck',tag:'SIX-PLUS HOLD’EM',desc:'36 cards. A flush beats a full house.',suit:'6+'},
 {id:'baccarat',title:'Baccarat',tag:'PUNTO BANCO',desc:'Player, Banker or Tie. Closest to nine.',suit:'9'},
 {id:'threecard',title:'Three Card Poker',tag:'ANTE & PLAY',desc:'Play your hand against the dealer.',suit:'3'},
 {id:'caribbean',title:'Caribbean Stud',tag:'FIVE-CARD SHOWDOWN',desc:'Read the upcard. Raise or fold.',suit:'♦'},
 {id:'paigow',title:'Pai Gow Poker',tag:'TWO HANDS, ONE DEAL',desc:'Set five cards behind two in front.',suit:'7'},
];
export const isExtra=(s:string):s is ExtraKind=>EXTRA_MODES.some(m=>m.id===s&&s!=='shortdeck');
export const isCasino=(s:string):s is CasinoKind=>['ochko','stoss','baccarat','threecard','caribbean','paigow'].includes(s);
export const fixedSeats=(s:string)=>['preferans','thousand'].includes(s)?3:s==='kozel'?4:s==='bura'||isCasino(s)?2:0;
export const titleOf=(s:string)=>EXTRA_MODES.find(m=>m.id===s)?.title??s;
