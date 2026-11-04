import React,{useEffect,useState} from 'react';
import {Pressable,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {cardText,type Player} from './engine';

export default function YourCards({player,handNumber,discards,onDiscards,canDraw,large}:{player:Player,handNumber:number,discards:number[],onDiscards:(cards:number[])=>void,canDraw:boolean,large:boolean}){
 const [expanded,setExpanded]=useState(false);const {width}=useWindowDimensions();
 useEffect(()=>setExpanded(false),[handNumber]);
 const count=player.cards.length,available=large?404:Math.min(width-80,324);
 const cardWidth=expanded?76:count>5?(large?40:29):(large?48:38);
 const overlap=expanded&&count>1?Math.max(0,(count*cardWidth-available)/(count-1)):0;
 return <View style={{width:'100%',alignItems:'center'}}>
 <Pressable accessibilityRole="button" accessibilityLabel={expanded?'Shrink your cards':'Enlarge your cards'} accessibilityState={{expanded}} onPress={()=>setExpanded(v=>!v)} style={{alignItems:'center',paddingVertical:6,minHeight:55}}>
 <View pointerEvents="none" style={{flexDirection:'row',alignItems:'center',justifyContent:'center'}}>{player.cards.map((c,i)=>{
  const red=['♥','♦'].includes(c.suit),selected=discards.includes(i);
  return <View key={i} accessibilityLabel={`${cardText(c)}${player.exposed.includes(i)?', exposed':''}${selected?', selected for discard':''}`} style={[s.card,{width:cardWidth,height:cardWidth*1.4,marginLeft:i?(overlap?-overlap:4):0,transform:[{rotate:`${(i-(count-1)/2)*(expanded?.5:2)}deg`}],borderColor:selected?'#E4BB5F':'#E5DCC4',borderWidth:selected?3:1}]}>
  <Text style={{fontSize:expanded?27:count>5?15:19,fontWeight:'800',color:red?'#AC493E':'#253B2F'}}>{({14:'A',13:'K',12:'Q',11:'J'} as Record<number,string>)[c.rank]||c.rank}</Text>
  <Text style={{fontSize:expanded?34:count>5?19:25,color:red?'#AC493E':'#253B2F'}}>{c.suit}</Text>
  {player.exposed.includes(i)&&<Text style={{position:'absolute',bottom:2,right:3,color:'#315B46',fontSize:expanded?8:5}}>EXPOSED</Text>}
  </View>;
 })}</View></Pressable>
 {canDraw&&expanded&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:5,justifyContent:'center',marginBottom:6}}>{player.cards.map((c,i)=><Pressable key={i} accessibilityRole="checkbox" accessibilityLabel={`Discard card ${i+1}: ${cardText(c)}`} accessibilityState={{checked:discards.includes(i)}} onPress={()=>onDiscards(discards.includes(i)?discards.filter(n=>n!==i):[...discards,i])} style={[s.discard,discards.includes(i)&&{backgroundColor:'#E6C376'}]}><Text style={{color:discards.includes(i)?'#20372A':'#E5EBD9',fontSize:12,fontWeight:'600'}}>{discards.includes(i)?'✓':'○'} {cardText(c)}</Text></Pressable>)}</View>}
 </View>;
}
const s=StyleSheet.create({card:{backgroundColor:'#FFFCEF',borderRadius:6,padding:5,justifyContent:'space-between',boxShadow:'0 3px 5px #00000045'},discard:{minHeight:40,paddingHorizontal:8,borderWidth:1,borderColor:'#8D9C77',borderRadius:7,justifyContent:'center'}});
