export type SessionPhase='dealing'|'thinking'|'placing'|'collecting'|'revealing'|null;
export const openingDealMs=(cards:number)=>650+Math.min(48,Math.max(0,cards))*75;
export const drawRevealMs=(cards:number)=>650+Math.min(8,Math.max(1,cards))*80;
/** Public decision complexity only; timing never consults hidden cards. */
export function thinkingMs(pressure=false,rng:()=>number=Math.random){return 1150+Math.floor(rng()*1050)+(pressure?450:0)+(rng()<.18?850:0);}
/** A constant thickness per physical card, including multi-deck casino shoes. */
export const deckThickness=(count:number)=>Math.max(0,count)*.11;
export const deckCapacity=(kind:string)=>kind==='blackjack'?312:kind==='baccarat'?416:kind==='paigow'?53:kind==='thousand'?24:['shortdeck','ochko','bura','seka'].includes(kind)?36:['preferans','kozel'].includes(kind)?32:52;
export function remainingStock(kind:string,state?:{deck?:readonly unknown[],shoe?:readonly unknown[],talon?:readonly unknown[],stage?:string}|null){if(!state)return deckCapacity(kind);if(state.shoe)return state.shoe.length;return(state.deck?.length??0)+(['preferans','thousand'].includes(kind)&&state.stage==='auction'?(state.talon?.length??0):0);}
