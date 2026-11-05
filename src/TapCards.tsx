import React,{useEffect,useState} from 'react';
import {Pressable,Text,View} from 'react-native';
import {cardText,type Card} from './engine';

export default function TapCards({cards,label,resetKey,scale=1,availableWidth=280,anchor='center',onExpandedChange}:{cards:{card:Card,hidden?:boolean}[],label:string,resetKey:string|number,scale?:number,availableWidth?:number,anchor?:'left'|'right'|'center',onExpandedChange?:(value:boolean)=>void}){
 const [expanded,setExpanded]=useState(false);
 useEffect(()=>{setExpanded(false);onExpandedChange?.(false)},[resetKey]);
 if(!cards.length)return null;
 const size=expanded?76:21*scale,n=cards.length;
 const gap=expanded&&n>1?Math.min(4,(availableWidth-n*size)/(n-1)):2;
 const width=n*size+(n-1)*gap,faceSpace=Math.max(18,size+Math.min(0,gap)-10),rankFont=Math.min(27,Math.floor(faceSpace/1.25)),suitFont=Math.min(34,Math.floor(faceSpace*1.1));
 return <Pressable accessibilityRole="button" accessibilityLabel={`${expanded?'Shrink':'Enlarge'} ${label}`} accessibilityState={{expanded}} onPress={()=>{setExpanded(v=>!v);onExpandedChange?.(!expanded)}} style={{alignSelf:anchor==='left'?'flex-start':anchor==='right'?'flex-end':'center',width:Math.max(44,width),minHeight:44,justifyContent:'center',alignItems:'center',paddingVertical:3}}>
 <View pointerEvents="none" style={{flexDirection:'row',alignItems:'center',justifyContent:'center'}}>{cards.map(({card,hidden},i)=>{
  const red=['♥','♦'].includes(card.suit);
  return <View key={i} accessibilityLabel={hidden?'Private card':cardText(card)} style={{width:size,height:expanded?size*1.4:29*scale,marginLeft:i?gap:0,backgroundColor:hidden?'#D3C5A8':'#FFFCED',borderWidth:1,borderColor:hidden?'#EBE0C6':'#CEC5AB',borderRadius:expanded?6:3,justifyContent:'center',alignItems:hidden||!expanded?'center':undefined,padding:expanded?5:0,transform:[{rotate:expanded?'0deg':'-4deg'}],boxShadow:expanded?'0 3px 5px #00000045':undefined}}>
  {hidden?<Text style={{fontSize:expanded?34:10*scale,color:'#557565'}}>✳</Text>:expanded?<><Text numberOfLines={1} style={{position:'absolute',top:5,left:5,fontSize:rankFont,lineHeight:Math.ceil(rankFont*1.08),fontWeight:'800',color:red?'#AF4D42':'#283D32'}}>{({15:'★',14:'A',13:'K',12:'Q',11:'J'} as Record<number,string>)[card.rank]||card.rank}</Text><Text numberOfLines={1} style={{position:'absolute',bottom:5,left:5,fontSize:suitFont,lineHeight:Math.ceil(suitFont*1.08),color:red?'#AF4D42':'#283D32'}}>{card.suit}</Text></>:<Text numberOfLines={1} style={{fontSize:Math.min(10*scale,(size-4)/(cardText(card).length*.65)),lineHeight:12*scale,fontWeight:'800',color:red?'#AF4D42':'#283D32',textAlign:'center'}}>{cardText(card)}</Text>}
  </View>;
 })}</View></Pressable>;
}

