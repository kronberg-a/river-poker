import React,{useEffect,useState} from 'react';
import {Pressable,Text,View} from 'react-native';
import {cardText,type Card} from './engine';
import CardArtwork from './CardArtwork';
import {useCardSkin} from './Appearance';

export default function TapCards({cards,label,resetKey,scale=1,availableWidth=280,anchor='center',onExpandedChange}:{cards:{card:Card,hidden?:boolean}[],label:string,resetKey:string|number,scale?:number,availableWidth?:number,anchor?:'left'|'right'|'center',onExpandedChange?:(value:boolean)=>void}){
 const theme=useCardSkin();
 const [expanded,setExpanded]=useState(false);
 useEffect(()=>{setExpanded(false);onExpandedChange?.(false)},[resetKey]);
 if(!cards.length)return null;
 const size=expanded?76:21*scale,n=cards.length;
 const gap=expanded&&n>1?Math.min(4,(availableWidth-n*size)/(n-1)):2;
 const width=n*size+(n-1)*gap;
 return <Pressable accessibilityRole="button" accessibilityLabel={`${expanded?'Shrink':'Enlarge'} ${label}`} accessibilityState={{expanded}} onPress={()=>{setExpanded(v=>!v);onExpandedChange?.(!expanded)}} style={{alignSelf:anchor==='left'?'flex-start':anchor==='right'?'flex-end':'center',width:Math.max(44,width),minHeight:44,justifyContent:'center',alignItems:'center',paddingVertical:3}}>
 <View pointerEvents="none" style={{flexDirection:'row',alignItems:'center',justifyContent:'center'}}>{cards.map(({card,hidden},i)=>{
  return <View key={i} accessibilityLabel={hidden?'Private card':cardText(card)} style={{width:size,height:expanded?size*1.4:29*scale,marginLeft:i?gap:0,backgroundColor:hidden?theme.back:theme.face,borderWidth:1,borderColor:theme.border,borderRadius:expanded?6:3,justifyContent:'center',alignItems:hidden||!expanded?'center':undefined,padding:expanded?5:0,transform:[{rotate:expanded?'0deg':'-4deg'}],boxShadow:expanded?'0 3px 5px #00000045':undefined}}>
  <CardArtwork card={card} width={size} height={expanded?size*1.4:29*scale} hidden={hidden} expanded={expanded} inline={!expanded} faceWidth={size+Math.min(0,gap)}/>
  </View>;
 })}</View></Pressable>;
}

