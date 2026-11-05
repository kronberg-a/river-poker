import React,{useEffect,useRef,useState} from 'react';
import {Pressable,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {cardText,type Card,type Player} from './engine';

export type TableHandPlay={active:boolean,legal:number[],onPlay:(index:number,card:Card)=>void};
export default function YourCards({player,handNumber,discards,onDiscards,canDraw,large,playMode}:{player:Player,handNumber:number,discards:number[],onDiscards:(cards:number[])=>void,canDraw:boolean,large:boolean,playMode?:TableHandPlay}){
 const [manualExpanded,setExpanded]=useState(false),[armed,setArmed]=useState<string|null>(null);const lastTap=useRef<{key:string,at:number}|null>(null);const {width}=useWindowDimensions();
 const handKey=player.cards.map(cardText).join('|');
 useEffect(()=>setExpanded(false),[handNumber]);
 useEffect(()=>{lastTap.current=null;setArmed(null)},[handNumber,handKey,playMode?.active]);
 const expanded=playMode?playMode.active:manualExpanded;
 const count=player.cards.length,available=large?404:Math.min(width-80,324);
 const cardWidth=expanded?76:count>5?(large?40:29):(large?48:38);
 const overlap=count>1?Math.max(0,(count*cardWidth-available)/(count-1)):0;
 const exposedWidth=cardWidth-overlap,rankSize=expanded?Math.min(27,Math.max(16,Math.floor((exposedWidth-8)/1.1))):Math.min(count>5?15:19,Math.floor(cardWidth*.45)),suitSize=expanded?Math.min(34,Math.max(20,exposedWidth-8)):Math.min(count>5?19:25,Math.floor(cardWidth*.56));
 const play=(i:number,c:Card)=>{if(!playMode?.active||!playMode.legal.includes(i))return;const now=Date.now(),key=cardText(c),previous=lastTap.current;lastTap.current={key,at:now};setArmed(key);if(previous?.key===key&&now-previous.at<=400){lastTap.current=null;setArmed(null);playMode.onPlay(i,c)}};
 const CardFace=playMode?Pressable:View;
 const cards=<View pointerEvents={playMode?undefined:'none'} style={{flexDirection:'row',alignItems:'center',justifyContent:'center'}}>{player.cards.map((c,i)=>{
  const red=['♥','♦'].includes(c.suit),selected=discards.includes(i),legal=!!playMode?.active&&playMode.legal.includes(i),focused=legal&&armed===cardText(c);
  return <CardFace key={`${cardText(c)}:${i}`} accessibilityRole={playMode?'button':undefined} accessibilityLabel={playMode?`Play ${cardText(c)} · double tap`:`${cardText(c)}${player.exposed.includes(i)?', exposed':''}${selected?', selected for discard':''}`} disabled={playMode?!legal:undefined} onPress={playMode?()=>play(i,c):undefined} style={[s.card,{width:cardWidth,height:cardWidth*1.4,pointerEvents:playMode?'auto':undefined,marginLeft:i?(overlap?-overlap:4):0,backgroundColor:playMode?.active&&!legal?'#D9DED1':'#FFFCEF',transform:[{rotate:`${(i-(count-1)/2)*(expanded?.5:2)}deg`},{translateY:focused?-5:0}],borderColor:selected||focused?'#E4BB5F':'#E5DCC4',borderWidth:selected||focused?3:1}]}>
  <Text numberOfLines={1} style={{position:'absolute',top:expanded?5:3,left:expanded?5:3,fontSize:rankSize,lineHeight:Math.ceil(rankSize*1.08),fontWeight:'800',color:red?'#AC493E':'#253B2F'}}>{({15:'★',14:'A',13:'K',12:'Q',11:'J'} as Record<number,string>)[c.rank]||c.rank}</Text>
  <Text numberOfLines={1} style={{position:'absolute',bottom:expanded?5:3,left:expanded?5:3,fontSize:suitSize,lineHeight:Math.ceil(suitSize*1.08),color:red?'#AC493E':'#253B2F'}}>{c.suit}</Text>
  {player.exposed.includes(i)&&(expanded?<Text style={{position:'absolute',bottom:2,right:3,color:'#315B46',fontSize:8}}>EXPOSED</Text>:<View style={{position:'absolute',bottom:3,right:3,width:4,height:4,borderRadius:2,backgroundColor:'#315B46'}}/>)}
  </CardFace>;
 })}</View>;
 return <View style={{width:'100%',alignItems:'center'}}>
 {playMode?<View style={{alignItems:'center',paddingVertical:6,minHeight:55}}>{cards}</View>:<Pressable accessibilityRole="button" accessibilityLabel={expanded?'Shrink your cards':'Enlarge your cards'} accessibilityState={{expanded}} onPress={()=>setExpanded(v=>!v)} style={{alignItems:'center',paddingVertical:6,minHeight:55}}>{cards}</Pressable>}
 {canDraw&&expanded&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:5,justifyContent:'center',marginBottom:6}}>{player.cards.map((c,i)=><Pressable key={i} accessibilityRole="checkbox" accessibilityLabel={`Discard card ${i+1}: ${cardText(c)}`} accessibilityState={{checked:discards.includes(i)}} onPress={()=>onDiscards(discards.includes(i)?discards.filter(n=>n!==i):[...discards,i])} style={[s.discard,discards.includes(i)&&{backgroundColor:'#E6C376'}]}><Text style={{color:discards.includes(i)?'#20372A':'#E5EBD9',fontSize:12,fontWeight:'600'}}>{discards.includes(i)?'✓':'○'} {cardText(c)}</Text></Pressable>)}</View>}
 </View>;
}
const s=StyleSheet.create({card:{backgroundColor:'#FFFCEF',borderRadius:6,padding:5,justifyContent:'space-between',boxShadow:'0 3px 5px #00000045'},discard:{minHeight:40,paddingHorizontal:8,borderWidth:1,borderColor:'#8D9C77',borderRadius:7,justifyContent:'center'}});
