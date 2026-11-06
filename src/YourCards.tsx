import React,{useEffect,useRef,useState} from 'react';
import {Pressable,StyleSheet,ScrollView,View,useWindowDimensions} from 'react-native';
import {cardText,type Card,type Player} from './engine';
import CardArtwork from './CardArtwork';
import {useCardSkin} from './Appearance';
import {CardArrival,type DealFlight} from './SessionMotion';
export type TableHandPlay={active:boolean,legal:number[],onPlay:(index:number,card:Card)=>void,selectionOnly?:boolean,selected?:number[],onSelect?:(index:number)=>void};
export default function YourCards({player,handNumber,discards,onDiscards,canDraw,large,playMode,flight}:{player:Player,handNumber:number,discards:number[],onDiscards:(cards:number[])=>void,canDraw:boolean,large:boolean,playMode?:TableHandPlay,flight?:DealFlight}){
 const [manualExpanded,setExpanded]=useState(false),[armed,setArmed]=useState<string|null>(null),lastTap=useRef<{key:string,at:number}|null>(null),{width}=useWindowDimensions();
 const handKey=player.cards.map(cardText).join('|');
 useEffect(()=>setExpanded(false),[handNumber]);
 useEffect(()=>{lastTap.current=null;setArmed(null)},[handNumber,handKey,playMode?.active]);
 const theme=useCardSkin(),expanded=playMode?playMode.active:manualExpanded,count=player.cards.length,available=large?404:Math.min(width-28,360);
 const rows=expanded&&count>6?2:1,columns=rows>1?Math.ceil(count/rows):count;
 const cardWidth=expanded?Math.max(44,Math.min(count>6?62:76,(available-Math.max(0,columns-1)*4)/Math.max(1,columns))):count>5?(large?40:29):(large?48:38),cardHeight=cardWidth*1.4;
 const gap=expanded?4:columns>1?Math.min(4,(available-columns*cardWidth)/(columns-1)):0,contentWidth=Math.max(available,columns*cardWidth+Math.max(0,columns-1)*gap),step=cardWidth+gap,height=rows*cardHeight+(rows-1)*8;
 const play=(i:number,c:Card)=>{if(!playMode?.active||!playMode.legal.includes(i))return;if(playMode.selectionOnly){playMode.onSelect?.(i);return;}const now=Date.now(),key=cardText(c),previous=lastTap.current;lastTap.current={key,at:now};setArmed(key);if(previous?.key===key&&now-previous.at<=400){lastTap.current=null;setArmed(null);playMode.onPlay(i,c)}};
 const cards=<ScrollView horizontal scrollEnabled={expanded&&contentWidth>available} showsHorizontalScrollIndicator={expanded&&contentWidth>available} style={{width:available,height,minHeight:44}} contentContainerStyle={{width:contentWidth}}><View style={{width:contentWidth,height}}>{player.cards.map((c,i)=>{
  const row=Math.floor(i/Math.max(1,columns)),col=i%Math.max(1,columns),rowCount=Math.min(columns,count-row*columns),left=(contentWidth-(rowCount*cardWidth+(rowCount-1)*gap))/2+col*step,top=row*(cardHeight+8);
  const selected=playMode?.selectionOnly?!!playMode.selected?.includes(i):discards.includes(i),legal=!!playMode?.active&&playMode.legal.includes(i),focused=legal&&armed===cardText(c),interactive=!!playMode||canDraw&&expanded;
  const face=<View pointerEvents="none" style={[s.card,{width:cardWidth,height:cardHeight,backgroundColor:playMode?.active&&!legal?theme.disabled:theme.face,transform:[{rotate:`${(col-(rowCount-1)/2)*(expanded?0:2)}deg`},{translateY:focused||selected?-5:0}],borderColor:selected||focused?'#E4BB5F':theme.border,borderWidth:selected||focused?3:1}]}><CardArtwork card={c} width={cardWidth} height={cardHeight} faceWidth={cardWidth+Math.min(0,gap)} expanded={expanded} exposed={player.exposed.includes(i)}/></View>;
  return <CardArrival key={`${handNumber}:${cardText(c)}:${player.cards.slice(0,i).filter(p=>cardText(p)===cardText(c)).length}`} flight={flight} index={i} count={count} step={step} layoutX={left+cardWidth/2-available/2} layoutY={top+cardHeight/2-height} style={{position:'absolute',left,top,width:cardWidth,height:cardHeight,zIndex:focused?3:1}}>
   {interactive?<Pressable accessibilityRole={playMode&&!playMode.selectionOnly?'button':'checkbox'} accessibilityLabel={playMode?.selectionOnly?`Select ${cardText(c)}`:playMode?`Play ${cardText(c)} · double tap`:`Discard ${cardText(c)}`} aria-checked={playMode?.selectionOnly||canDraw&&expanded?selected:undefined} accessibilityState={playMode&&!playMode.selectionOnly?{selected:focused}:{checked:selected}} disabled={playMode?!legal:false} onPress={event=>{event.stopPropagation();if(playMode)play(i,c);else onDiscards(selected?discards.filter(n=>n!==i):[...discards,i])}} style={{width:cardWidth,height:cardHeight,minHeight:44}}>{face}</Pressable>:<View accessibilityLabel={`${cardText(c)}${player.exposed.includes(i)?', exposed':''}`}>{face}</View>}
  </CardArrival>;
 })}</View></ScrollView>;
 return <View style={{width:'100%',alignItems:'center',paddingTop:6}}>{playMode?<View style={{paddingVertical:6}}>{cards}</View>:<Pressable accessibilityRole="button" accessibilityLabel={expanded?'Shrink your cards':'Enlarge your cards'} accessibilityState={{expanded}} disabled={!!flight?.opening&&flight.enabled} onPress={()=>setExpanded(v=>!v)} style={{paddingVertical:6,minHeight:55}}>{cards}</Pressable>}</View>;
}
const s=StyleSheet.create({card:{borderRadius:6,padding:5,boxShadow:'0 3px 5px #00000045'}});
