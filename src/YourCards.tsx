import React,{useEffect,useRef,useState} from 'react';
import {Pressable,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {cardText,type Card,type Player} from './engine';
import CardArtwork from './CardArtwork';
import {useCardSkin} from './Appearance';
import {CardArrival,type DealFlight} from './SessionMotion';

export type TableHandPlay={active:boolean,legal:number[],onPlay:(index:number,card:Card)=>void};
export default function YourCards({player,handNumber,discards,onDiscards,canDraw,large,playMode,flight}:{player:Player,handNumber:number,discards:number[],onDiscards:(cards:number[])=>void,canDraw:boolean,large:boolean,playMode?:TableHandPlay,flight?:DealFlight}){
 const [manualExpanded,setExpanded]=useState(false),[armed,setArmed]=useState<string|null>(null);const lastTap=useRef<{key:string,at:number}|null>(null);const {width}=useWindowDimensions();
 const handKey=player.cards.map(cardText).join('|');
 useEffect(()=>setExpanded(false),[handNumber]);
 useEffect(()=>{lastTap.current=null;setArmed(null)},[handNumber,handKey,playMode?.active]);
 const theme=useCardSkin();
 const expanded=playMode?playMode.active:manualExpanded;
 const count=player.cards.length,available=large?404:Math.min(width-80,324);
 const cardWidth=expanded?76:count>5?(large?40:29):(large?48:38);
 const overlap=count>1?Math.max(0,(count*cardWidth-available)/(count-1)):0;
 const exposedWidth=cardWidth-overlap;
 const play=(i:number,c:Card)=>{if(!playMode?.active||!playMode.legal.includes(i))return;const now=Date.now(),key=cardText(c),previous=lastTap.current;lastTap.current={key,at:now};setArmed(key);if(previous?.key===key&&now-previous.at<=400){lastTap.current=null;setArmed(null);playMode.onPlay(i,c)}};
 const CardFace=playMode?Pressable:View;
 const cards=<View pointerEvents={playMode?undefined:'none'} style={{flexDirection:'row',alignItems:'center',justifyContent:'center'}}>{player.cards.map((c,i)=>{
  const selected=discards.includes(i),legal=!!playMode?.active&&playMode.legal.includes(i),focused=legal&&armed===cardText(c);
  return <CardArrival key={`${handNumber}:${cardText(c)}:${player.cards.slice(0,i).filter(p=>cardText(p)===cardText(c)).length}`} flight={flight} index={i} count={count} step={cardWidth+(overlap?-overlap:4)} style={{width:cardWidth,height:cardWidth*1.4,marginLeft:i?(overlap?-overlap:4):0}}><CardFace accessibilityRole={playMode?'button':undefined} accessibilityLabel={playMode?`Play ${cardText(c)} · double tap`:`${cardText(c)}${player.exposed.includes(i)?', exposed':''}${selected?', selected for discard':''}`} disabled={playMode?!legal:undefined} onPress={playMode?()=>play(i,c):undefined} style={[s.card,{width:cardWidth,height:cardWidth*1.4,pointerEvents:playMode?'auto':undefined,backgroundColor:playMode?.active&&!legal?theme.disabled:theme.face,transform:[{rotate:`${(i-(count-1)/2)*(expanded?.5:2)}deg`},{translateY:focused?-5:0}],borderColor:selected||focused?'#E4BB5F':theme.border,borderWidth:selected||focused?3:1}]}>
  <CardArtwork card={c} width={cardWidth} height={cardWidth*1.4} faceWidth={exposedWidth} expanded={expanded} exposed={player.exposed.includes(i)}/>
  </CardFace></CardArrival>;
 })}</View>;
 return <View style={{width:'100%',alignItems:'center'}}>
 {playMode?<View style={{alignItems:'center',paddingVertical:6,minHeight:55}}>{cards}</View>:<Pressable accessibilityRole="button" accessibilityLabel={expanded?'Shrink your cards':'Enlarge your cards'} accessibilityState={{expanded}} disabled={!!flight?.opening&&flight.enabled} onPress={()=>setExpanded(v=>!v)} style={{alignItems:'center',paddingVertical:6,minHeight:55}}>{cards}</Pressable>}
 {canDraw&&expanded&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:5,justifyContent:'center',marginBottom:6}}>{player.cards.map((c,i)=><Pressable key={i} accessibilityRole="checkbox" accessibilityLabel={`Discard card ${i+1}: ${cardText(c)}`} accessibilityState={{checked:discards.includes(i)}} onPress={()=>onDiscards(discards.includes(i)?discards.filter(n=>n!==i):[...discards,i])} style={[s.discard,discards.includes(i)&&{backgroundColor:'#E6C376'}]}><Text style={{color:discards.includes(i)?'#20372A':'#E5EBD9',fontSize:12,fontWeight:'600'}}>{discards.includes(i)?'✓':'○'} {cardText(c)}</Text></Pressable>)}</View>}
 </View>;
}
const s=StyleSheet.create({card:{backgroundColor:'#FFFCEF',borderRadius:6,padding:5,justifyContent:'space-between',boxShadow:'0 3px 5px #00000045'},discard:{minHeight:40,paddingHorizontal:8,borderWidth:1,borderColor:'#8D9C77',borderRadius:7,justifyContent:'center'}});
