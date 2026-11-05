import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,View,type ViewStyle} from 'react-native';
const Context=createContext(true);
export const useReducedMotion=()=>useContext(Context);
export function SessionMotionProvider({children}:{children:React.ReactNode}){const [reduced,setReduced]=useState(true);useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)setReduced(v)});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>{live=false;sub.remove()}},[]);return <Context.Provider value={reduced}>{children}</Context.Provider>}
export type DealFlight={x:number,y:number,seat:number,stride:number,round:number,opening:boolean,enabled:boolean,sources?:{x:number,y:number}[]};
export function CardArrival({children,flight,index,count,step,hidden=false,style,layoutX,layoutY}:{children:React.ReactNode,flight?:DealFlight,index:number,count:number,step:number,hidden?:boolean,style?:ViewStyle,layoutX?:number,layoutY?:number}){
 const reduced=useReducedMotion(),arrival=useRef(new Animated.Value(flight?.enabled&&!reduced?0:1)).current,flip=useRef(new Animated.Value(1)).current,resize=useRef(new Animated.Value(1)).current,shiftX=useRef(new Animated.Value(0)).current,shiftY=useRef(new Animated.Value(0)).current,wasHidden=useRef(hidden);
 const width=typeof style?.width==='number'?style.width:0,height=typeof style?.height==='number'?style.height:0;
 const x=layoutX??(index-(count-1)/2)*step,y=layoutY??-height/2,previous=useRef({width,x,y});
 useEffect(()=>{const before=previous.current;previous.current={width,x,y};if(reduced||!before.width||!width){resize.setValue(1);shiftX.setValue(0);shiftY.setValue(0);return;}
  const options={duration:520,easing:Easing.inOut(Easing.cubic),useNativeDriver:Platform.OS!=='web'};
  resize.stopAnimation(value=>{resize.setValue(value*before.width/width);Animated.timing(resize,{...options,toValue:1}).start()});
  shiftX.stopAnimation(value=>{shiftX.setValue(value+before.x-x);Animated.timing(shiftX,{...options,toValue:0}).start()});
  shiftY.stopAnimation(value=>{shiftY.setValue(value+before.y-y);Animated.timing(shiftY,{...options,toValue:0}).start()});
  return()=>{resize.stopAnimation();shiftX.stopAnimation();shiftY.stopAnimation()};
 },[width,x,y,reduced,resize,shiftX,shiftY]);
 useEffect(()=>{if(!flight?.enabled||reduced){arrival.setValue(1);return;}arrival.setValue(0);const delay=flight.opening?(index*flight.stride+flight.seat)*75:Math.min(index,8)*80;const motion=Animated.sequence([Animated.delay(delay),Animated.timing(arrival,{toValue:1,duration:600,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'})]);motion.start();return()=>motion.stop()},[flight?.round,reduced]);
 useEffect(()=>{const reveal=wasHidden.current&&!hidden;wasHidden.current=hidden;if(!reveal||reduced){flip.setValue(1);return;}flip.setValue(0);const a=Animated.timing(flip,{toValue:1,duration:550,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'});a.start();return()=>a.stop()},[hidden,reduced]);
 const source=flight?.sources?.[index]??flight;
 const dx=(source?.x??0)+(count-1)*step/2-index*step,dy=source?.y??-18;
 return <Animated.View style={[style,{opacity:arrival.interpolate({inputRange:[0,.12,1],outputRange:[0,1,1]}),transform:[{translateX:Animated.add(shiftX,arrival.interpolate({inputRange:[0,1],outputRange:[dx,0]}))},{translateY:Animated.add(shiftY,arrival.interpolate({inputRange:[0,1],outputRange:[dy,0]}))},{rotate:arrival.interpolate({inputRange:[0,1],outputRange:['-9deg','0deg']})},{scale:resize},{scaleX:flip.interpolate({inputRange:[0,1],outputRange:[.05,1]})}]}]}>{children}</Animated.View>;
}
