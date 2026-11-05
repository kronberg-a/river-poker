import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,View,type ViewStyle} from 'react-native';
const Context=createContext(true);
export const useReducedMotion=()=>useContext(Context);
export function SessionMotionProvider({children}:{children:React.ReactNode}){const [reduced,setReduced]=useState(true);useEffect(()=>{let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)setReduced(v)});const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>{live=false;sub.remove()}},[]);return <Context.Provider value={reduced}>{children}</Context.Provider>}
export type DealFlight={x:number,y:number,seat:number,stride:number,round:number,opening:boolean,enabled:boolean,sources?:{x:number,y:number}[]};
export function CardArrival({children,flight,index,count,step,hidden=false,style}:{children:React.ReactNode,flight?:DealFlight,index:number,count:number,step:number,hidden?:boolean,style?:ViewStyle}){
 const reduced=useReducedMotion(),arrival=useRef(new Animated.Value(flight?.enabled&&!reduced?0:1)).current,flip=useRef(new Animated.Value(1)).current,resize=useRef(new Animated.Value(1)).current,wasHidden=useRef(hidden);
 const width=typeof style?.width==='number'?style.width:0,height=typeof style?.height==='number'?style.height:0,previousWidth=useRef(width);
 useEffect(()=>{const before=previousWidth.current;previousWidth.current=width;if(reduced||!before||!width||before===width){resize.setValue(1);return;}resize.setValue(before/width);const a=Animated.timing(resize,{toValue:1,duration:420,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'});a.start();return()=>a.stop()},[width,reduced,resize]);
 useEffect(()=>{if(!flight?.enabled||reduced){arrival.setValue(1);return;}arrival.setValue(0);const delay=flight.opening?(index*flight.stride+flight.seat)*75:Math.min(index,8)*80;const motion=Animated.sequence([Animated.delay(delay),Animated.timing(arrival,{toValue:1,duration:600,easing:Easing.out(Easing.cubic),useNativeDriver:Platform.OS!=='web'})]);motion.start();return()=>motion.stop()},[flight?.round,reduced]);
 useEffect(()=>{const reveal=wasHidden.current&&!hidden;wasHidden.current=hidden;if(!reveal||reduced){flip.setValue(1);return;}flip.setValue(0);const a=Animated.timing(flip,{toValue:1,duration:550,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'});a.start();return()=>a.stop()},[hidden,reduced]);
 const source=flight?.sources?.[index]??flight;
 const dx=(source?.x??0)+(count-1)*step/2-index*step,dy=source?.y??-18;
 return <Animated.View style={[style,{opacity:arrival.interpolate({inputRange:[0,.12,1],outputRange:[0,1,1]}),transform:[{translateX:arrival.interpolate({inputRange:[0,1],outputRange:[dx,0]})},{translateY:arrival.interpolate({inputRange:[0,1],outputRange:[dy,0]})},{rotate:arrival.interpolate({inputRange:[0,1],outputRange:['-9deg','0deg']})},{translateY:Animated.multiply(Animated.subtract(1,resize),height/2)},{scale:resize},{scaleX:flip.interpolate({inputRange:[0,1],outputRange:[.05,1]})}]}]}>{children}</Animated.View>;
}
