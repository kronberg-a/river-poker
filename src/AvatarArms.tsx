import React from 'react';
import {Animated,View} from 'react-native';

type Point={x:number,y:number};
const steps=[0,.25,.5,.75,1];
function pose(shoulder:Point,target:Point,bend:number){
 const upper=18,fore=20,dx=target.x-shoulder.x,dy=target.y-shoulder.y;
 const distance=Math.min(upper+fore-.05,Math.max(Math.abs(upper-fore)+.05,Math.hypot(dx,dy)));
 const direction=Math.atan2(dy,dx),theta=direction+bend*Math.acos(Math.max(-1,Math.min(1,(upper*upper+distance*distance-fore*fore)/(2*upper*distance))));
 const elbow={x:shoulder.x+upper*Math.cos(theta),y:shoulder.y+upper*Math.sin(theta)};
 const hand={x:shoulder.x+distance*Math.cos(direction),y:shoulder.y+distance*Math.sin(direction)};
 return{elbow,hand,upperAngle:theta*180/Math.PI,foreAngle:Math.atan2(hand.y-elbow.y,hand.x-elbow.x)*180/Math.PI};
}

/** Two fixed-length bones keep the elbow and wrist connected throughout a reach. */
export default function AvatarArm({shoulder,rest,reach,bend,motion,skin,shirt,far=false}:{shoulder:Point,rest:Point,reach:Point,bend:number,motion:Animated.AnimatedInterpolation<number>,skin:string,shirt:string,far?:boolean}){
 const frames=steps.map(t=>pose(shoulder,{x:rest.x+(reach.x-rest.x)*t,y:rest.y+(reach.y-rest.y)*t},bend));
 const interpolate=(values:number[])=>motion.interpolate({inputRange:steps,outputRange:values});
 return <View pointerEvents="none" style={{position:'absolute',left:0,top:0,width:84,height:88}}>
 <Animated.View style={{position:'absolute',left:0,top:0,width:18,height:far?11:13,borderRadius:7,borderWidth:.8,borderColor:'#504334',backgroundColor:shirt,transform:[{translateX:interpolate(frames.map(f=>(shoulder.x+f.elbow.x)/2-9))},{translateY:interpolate(frames.map(f=>(shoulder.y+f.elbow.y)/2-(far?5.5:6.5)))},{rotate:motion.interpolate({inputRange:steps,outputRange:frames.map(f=>`${f.upperAngle}deg`)})}]}}/>
 <Animated.View style={{position:'absolute',left:0,top:0,width:20,height:far?8:10,borderRadius:6,backgroundColor:skin,transform:[{translateX:interpolate(frames.map(f=>(f.elbow.x+f.hand.x)/2-10))},{translateY:interpolate(frames.map(f=>(f.elbow.y+f.hand.y)/2-(far?4:5)))},{rotate:motion.interpolate({inputRange:steps,outputRange:frames.map(f=>`${f.foreAngle}deg`)})}]}}/>
 <Animated.View style={{position:'absolute',left:0,top:0,width:12,height:9,borderRadius:5,backgroundColor:skin,transform:[{translateX:interpolate(frames.map(f=>f.hand.x-6))},{translateY:interpolate(frames.map(f=>f.hand.y-4.5))},{rotate:motion.interpolate({inputRange:steps,outputRange:frames.map(f=>`${f.foreAngle}deg`)})}]}}/>
 </View>;
}

