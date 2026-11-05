import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {BOT_SKINS,type BotSkin} from './botLooks';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CARD_SKINS={
 classic:{name:'Classic',description:'The original clean, easy-to-read deck.',face:'#FFFCEF',disabled:'#D9DED1',border:'#E5DCC4',ink:'#253B2F',red:'#AC493E',accent:'#B69A60',back:'#D3C5A8',backInk:'#557565'},
 royal:{name:'Royal Court',description:'Parchment, burgundy and illustrated royal figures.',face:'#FFF5DC',disabled:'#D8D2BE',border:'#B99A55',ink:'#382E26',red:'#9E3433',accent:'#B68A35',back:'#6F292D',backInk:'#E9CF8E'},
 midnight:{name:'Midnight',description:'Charcoal, copper and geometric court portraits.',face:'#252C29',disabled:'#424B43',border:'#B69B62',ink:'#F1E9D5',red:'#ECA88A',accent:'#D3B775',back:'#18221E',backInk:'#D3B775'},
} as const;
export const CHIP_SKINS={
 classic:{name:'Club',description:'Original striped clay chips.',colors:['#303B39','#314D47','#A2674B','#B14D41','#C4BA9E'],edge:'#E7DABB',stripe:'#F0E6CE'},
 ceramic:{name:'Ceramic',description:'Bright ivory centers and bold colored rims.',colors:['#303A36','#2F7352','#B58535','#B34B3D','#6F786F'],edge:'#F6F2E8',stripe:'#F8F4E9'},
 gilded:{name:'Gilded',description:'Dark enamel, gold notches and fine engraved rings.',colors:['#262D29','#263D30','#493B29','#4C2D29','#4C4A3F'],edge:'#D7B664',stripe:'#D7B664'},
} as const;
export type CardSkin=keyof typeof CARD_SKINS;
export type ChipSkin=keyof typeof CHIP_SKINS;
type Appearance={botSkin:BotSkin,setBotSkin:(s:BotSkin)=>void,cardSkin:CardSkin,chipSkin:ChipSkin,setCardSkin:(s:CardSkin)=>void,setChipSkin:(s:ChipSkin)=>void};
const Context=createContext<Appearance>({botSkin:'club',setBotSkin:()=>{},cardSkin:'classic',chipSkin:'classic',setCardSkin:()=>{},setChipSkin:()=>{}});
export const useAppearance=()=>useContext(Context);
export const useCardSkin=()=>CARD_SKINS[useAppearance().cardSkin];
export function AppearanceProvider({children}:{children:React.ReactNode}){
 const [botSkin,setBot]=useState<BotSkin>('club');
 const [cardSkin,setCard]=useState<CardSkin>('classic'),[chipSkin,setChip]=useState<ChipSkin>('classic'),[loaded,setLoaded]=useState(false);const edited=useRef(false);
 useEffect(()=>{let live=true;AsyncStorage.getItem('river-appearance-v1').then(raw=>{if(!live||edited.current||!raw)return;const value=JSON.parse(raw);if(Object.hasOwn(BOT_SKINS,value.botSkin))setBot(value.botSkin);if(Object.hasOwn(CARD_SKINS,value.cardSkin))setCard(value.cardSkin);if(Object.hasOwn(CHIP_SKINS,value.chipSkin))setChip(value.chipSkin)}).catch(()=>{}).finally(()=>{if(live)setLoaded(true)});return()=>{live=false}},[]);
 useEffect(()=>{if(loaded)AsyncStorage.setItem('river-appearance-v1',JSON.stringify({cardSkin,chipSkin,botSkin})).catch(()=>{})},[cardSkin,chipSkin,botSkin,loaded]);
 return <Context.Provider value={{botSkin,setBotSkin:s=>{edited.current=true;setBot(s)},cardSkin,chipSkin,setCardSkin:s=>{edited.current=true;setCard(s)},setChipSkin:s=>{edited.current=true;setChip(s)}}}>{children}</Context.Provider>;
}

