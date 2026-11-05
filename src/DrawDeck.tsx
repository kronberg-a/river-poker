import React,{useEffect,useRef,useState} from 'react';
import {Animated,Easing,Text,View} from 'react-native';
import CardArtwork from './CardArtwork';
import {useCardSkin} from './Appearance';
import {useReducedMotion} from './SessionMotion';
import {deckThickness,openingDealMs} from './sessionTiming';
export default function DrawDeck({count,total,round,opening,dealt,large}:{count:number,total:number,round:number,opening:boolean,dealt:number,large:boolean}){
 const theme=useCardSkin(),reduced=useReducedMotion(),safe=Math.max(0,Math.min(total,count)),shown=useRef(new Animated.Value(opening?total:safe)).current,[display,setDisplay]=useState(opening?total:safe),lastRound=useRef(-1);
 const width=large?39:29,height=width*1.4,max=deckThickness(total);
 useEffect(()=>{const listener=shown.addListener(({value})=>setDisplay(Math.round(value)));return()=>shown.removeListener(listener)},[shown]);
 useEffect(()=>{const fresh=lastRound.current!==round;lastRound.current=round;shown.stopAnimation();if(reduced){shown.setValue(safe);setDisplay(safe);return;}if(fresh&&opening)shown.setValue(total);const a=Animated.timing(shown,{toValue:safe,duration:fresh&&opening?openingDealMs(dealt):650,easing:Easing.inOut(Easing.sin),useNativeDriver:false});a.start();return()=>a.stop()},[safe,total,round,reduced]);
 const thickness=shown.interpolate({inputRange:[0,total||1],outputRange:[0,max]});
 return <View accessible accessibilityLabel={`Draw deck: ${display} of ${total} cards remaining`} style={{width:width+8,height:height+max+19,alignItems:'center'}}>
 <View style={{position:'absolute',left:0,top:max,width,height,borderWidth:1,borderStyle:display?'solid':'dashed',borderColor:display?'#9F9B87':'#8A9B7A',borderRadius:4,backgroundColor:display?'#E8E0CB':'#315B46'}}/>
 {display>0&&<><Animated.View style={{position:'absolute',left:0,top:Animated.subtract(max,thickness),width,height:Animated.add(height,thickness),backgroundColor:'#D7CFBA',borderWidth:1,borderColor:'#7B806B',borderRadius:4}}/>
 {Array.from({length:Math.min(12,Math.ceil(display/4))},(_,i)=><Animated.View key={i} style={{position:'absolute',left:0,top:Animated.add(Animated.subtract(max,thickness),Animated.multiply(thickness,i/Math.min(12,Math.ceil(display/4)))),width,height,borderWidth:1,borderColor:'#B3AA91',borderRadius:4,backgroundColor:'#E5DDC9'}}/>)}
 <Animated.View style={{position:'absolute',left:0,top:Animated.subtract(max,thickness),width,height,borderRadius:4,borderWidth:1,borderColor:theme.border,backgroundColor:theme.back,boxShadow:'0 3px 4px #00000040'}}><CardArtwork card={{rank:14,suit:'♠'}} width={width} height={height} hidden/></Animated.View></>}
 <Text style={{position:'absolute',top:max+height+4,left:-8,right:-8,fontSize:large?10:8,lineHeight:12,fontWeight:'700',color:'#DED6B9',textAlign:'center'}}>{display} cards</Text>
 </View>;
}
