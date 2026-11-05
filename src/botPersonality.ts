export type BotStyle='mixed'|'balanced'|'cautious'|'aggressive';
export const BOT_STYLES:BotStyle[]=['mixed','balanced','cautious','aggressive'];
export const STYLE_HELP:Record<BotStyle,string>={mixed:'Different personalities around the table.',balanced:'Steady calls, selective pressure.',cautious:'Protects chips and needs stronger hands.',aggressive:'More pressure, larger value bets and more bluffs.'};
export const PERSONALITIES={
 balanced:{name:'Balanced',valueShift:0,callMargin:0,betScale:1,bluffScale:1,bidShift:0},
 cautious:{name:'Cautious',valueShift:.045,callMargin:.025,betScale:.82,bluffScale:.45,bidShift:-8},
 aggressive:{name:'Aggressive',valueShift:-.035,callMargin:-.012,betScale:1.2,bluffScale:1.9,bidShift:8},
};
export const personality=(seat:number,style:BotStyle='mixed')=>PERSONALITIES[style==='mixed'?(['balanced','cautious','balanced','aggressive','cautious','aggressive'] as const)[seat%6]:style];
