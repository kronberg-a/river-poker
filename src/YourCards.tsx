import React,{useEffect,useState} from 'react';
import {Modal,Pressable,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {cardText,type Player} from './engine';

export default function YourCards({player,handNumber,discards,onDiscards,canDraw,large}:{player:Player,handNumber:number,discards:number[],onDiscards:(cards:number[])=>void,canDraw:boolean,large:boolean}){
 const [expanded,setExpanded]=useState(false);const {width}=useWindowDimensions();
 useEffect(()=>setExpanded(false),[handNumber]);
 const compactWidth=player.cards.length>5?(large?40:29):(large?48:38);
 const expandedWidth=Math.min(76,Math.floor((Math.min(width-64,640)-24)/Math.min(player.cards.length,4))-8);
 const cards=(big:boolean)=>player.cards.map((c,i)=>{
  const w=big?expandedWidth:compactWidth;const red=['♥','♦'].includes(c.suit),selected=discards.includes(i);
  return <View key={i} accessibilityLabel={`${cardText(c)}${player.exposed.includes(i)?', exposed':''}${selected?', selected for discard':''}`} style={[s.card,{width:w,height:w*1.4,transform:[{rotate:`${(i-(player.cards.length-1)/2)*(big?0:2)}deg`}],borderColor:selected?'#E4BB5F':'#E5DCC4',borderWidth:selected?3:1}]}><Text style={{fontSize:big?27:player.cards.length>5?15:19,fontWeight:'800',color:red?'#AC493E':'#253B2F',alignSelf:'flex-start'}}>{({14:'A',13:'K',12:'Q',11:'J'} as Record<number,string>)[c.rank]||c.rank}</Text><Text style={{fontSize:big?34:player.cards.length>5?19:25,color:red?'#AC493E':'#253B2F',alignSelf:'flex-end'}}>{c.suit}</Text>{player.exposed.includes(i)&&<Text style={{position:'absolute',bottom:2,left:3,color:'#315B46',fontSize:big?8:5}}>EXPOSED</Text>}</View>;
 });
 return <>
 <Pressable accessibilityRole="button" accessibilityLabel="Enlarge your cards" accessibilityHint="Tap again in the enlarged view to return your cards to the table" onPress={()=>setExpanded(true)} style={{alignItems:'center',paddingHorizontal:8,paddingTop:6,paddingBottom:3,minHeight:55}}><View pointerEvents="none" style={[s.row,{gap:4}]}>{cards(false)}</View><Text style={{fontSize:8,color:'#D4DBC8',marginTop:4,letterSpacing:.3}}>YOUR CARDS · TAP TO ENLARGE</Text></Pressable>
 <Modal visible={expanded} transparent animationType="fade" onRequestClose={()=>setExpanded(false)} statusBarTranslucent>
 <View style={s.overlay}>
 <Pressable accessibilityRole="button" accessibilityLabel="Return cards to table" onPress={()=>setExpanded(false)} style={StyleSheet.absoluteFill}/>
 <View accessibilityViewIsModal style={s.panel}>
 <Text style={s.title}>Your hand</Text><Text style={s.hint}>Tap the cards again to return them to the table.</Text>
 <Pressable accessibilityRole="button" accessibilityLabel="Return your enlarged cards to the table" onPress={()=>setExpanded(false)} style={{paddingVertical:20,alignItems:'center'}}><View pointerEvents="none" style={[s.row,{gap:8,flexWrap:'wrap',justifyContent:'center'}]}>{cards(true)}</View></Pressable>
 {canDraw&&<View style={{gap:8,marginBottom:15}}><Text style={s.hint}>Select cards to discard:</Text><View style={[s.row,{flexWrap:'wrap',gap:7,justifyContent:'center'}]}>{player.cards.map((c,i)=><Pressable key={i} accessibilityRole="checkbox" accessibilityLabel={`Discard card ${i+1}: ${cardText(c)}`} accessibilityState={{checked:discards.includes(i)}} onPress={()=>onDiscards(discards.includes(i)?discards.filter(n=>n!==i):[...discards,i])} style={[s.discard,discards.includes(i)&&{backgroundColor:'#E6C376'}]}><Text style={{color:discards.includes(i)?'#20372A':'#E5EBD9',fontSize:13,fontWeight:'600'}}>{discards.includes(i)?'✓':'○'} {cardText(c)}</Text></Pressable>)}</View></View>}
 <Text style={s.privacy}>{player.exposed.length?'Your private cards are hidden from bots. Cards marked Exposed are public.':'Only you can see these cards. Bots cannot see your private hand.'}</Text>
 <Pressable accessibilityRole="button" onPress={()=>setExpanded(false)} style={s.close}><Text style={{color:'#203A2C',fontWeight:'700'}}>Return to table ↓</Text></Pressable>
 </View></View></Modal>
 </>;
}
const s=StyleSheet.create({row:{flexDirection:'row',alignItems:'center'},card:{backgroundColor:'#FFFCEF',borderRadius:6,padding:5,justifyContent:'space-between',boxShadow:'0 3px 5px #00000045'},overlay:{flex:1,backgroundColor:'#07140FDB',alignItems:'center',justifyContent:'center',padding:20},panel:{backgroundColor:'#203D2E',borderWidth:1,borderColor:'#647757',borderRadius:22,padding:20,maxWidth:680,width:'100%',boxShadow:'0 15px 45px #00000055'},title:{fontSize:24,fontWeight:'700',color:'#F4E9CC',textAlign:'center'},hint:{fontSize:12,color:'#C5D0BB',textAlign:'center',lineHeight:18,marginTop:7},privacy:{fontSize:11,color:'#B2C5AF',lineHeight:18,textAlign:'center'},close:{minHeight:45,backgroundColor:'#E4C67E',borderRadius:10,alignItems:'center',justifyContent:'center',marginTop:16},discard:{minHeight:42,paddingHorizontal:12,borderWidth:1,borderColor:'#8D9C77',borderRadius:8,justifyContent:'center'}});
