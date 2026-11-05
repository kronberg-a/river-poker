import React,{useEffect,useState} from 'react';
import {Pressable,View} from 'react-native';
import {cardText,type Card} from './engine';
import CardArtwork from './CardArtwork';
import {useCardSkin} from './Appearance';
import {CardArrival,type DealFlight} from './SessionMotion';
export default function TapCards({cards,label,resetKey,scale=1,availableWidth=280,anchor='center',onExpandedChange,flight}:{cards:{card:Card,hidden?:boolean}[],label:string,resetKey:string|number,scale?:number,availableWidth?:number,anchor?:'left'|'right'|'center',onExpandedChange?:(value:boolean)=>void,flight?:DealFlight}){
 const theme=useCardSkin(),[expanded,setExpanded]=useState(false);
 useEffect(()=>{setExpanded(false);onExpandedChange?.(false)},[resetKey]);
 if(!cards.length)return null;
 const n=cards.length,columns=expanded&&n>6?Math.ceil(n/2):n,rows=expanded&&n>6?2:1,size=expanded?Math.min(76,(availableWidth-(columns-1)*4)/columns):21*scale,h=expanded?size*1.4:29*scale,gap=expanded?4:2,width=columns*size+(columns-1)*gap,height=rows*h+(rows-1)*7;
 return <Pressable accessibilityRole="button" accessibilityLabel={`${expanded?'Shrink':'Enlarge'} ${label}`} accessibilityState={{expanded}} disabled={!!flight?.opening&&flight.enabled} onPress={()=>{setExpanded(v=>!v);onExpandedChange?.(!expanded)}} style={{alignSelf:anchor==='left'?'flex-start':anchor==='right'?'flex-end':'center',width:Math.max(44,width),minHeight:44,justifyContent:'center',alignItems:'center',paddingVertical:3}}>
 <View pointerEvents="none" style={{width,height}}>{cards.map(({card,hidden},i)=>{const row=Math.floor(i/columns),col=i%columns,rowCount=Math.min(columns,n-row*columns),left=(width-(rowCount*size+(rowCount-1)*gap))/2+col*(size+gap),top=row*(h+7);
  return <CardArrival key={`${resetKey}:${cardText(card)}:${cards.slice(0,i).filter(c=>cardText(c.card)===cardText(card)).length}`} flight={flight} hidden={hidden} index={i} count={n} step={size+gap} layoutX={left+size/2-(anchor==='left'?0:anchor==='right'?width:width/2)} layoutY={top+h/2-height} style={{position:'absolute',left,top,width:size,height:h}}><View accessibilityLabel={hidden?'Private card':cardText(card)} style={{width:size,height:h,backgroundColor:hidden?theme.back:theme.face,borderWidth:1,borderColor:theme.border,borderRadius:expanded?6:3,padding:expanded?5:0,boxShadow:expanded?'0 3px 5px #00000045':undefined}}><CardArtwork card={card} width={size} height={h} hidden={hidden} expanded={expanded} inline={!expanded} faceWidth={size}/></View></CardArrival>;
 })}</View></Pressable>;
}
