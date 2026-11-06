import {personality} from './botPersonality';
import React,{useEffect,useRef,useState} from 'react';
import {Animated,Easing,Platform,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import YourCards,{type TableHandPlay} from './YourCards';
import TapCards from './TapCards';
import AvatarArm from './AvatarArms';
import {useAppearance,CHIP_SKINS} from './Appearance';
import {useReducedMotion,type DealFlight} from './SessionMotion';
import {deckCapacity,type SessionPhase} from './sessionTiming';
import {BOT_SKINS,type BotLook} from './botLooks';
import DrawDeck from './DrawDeck';
import {cardText,type Card,type Game,type Player} from './engine';

/** Layered vector-like figures: all movement stays on transform/opacity. */
export function Person({id,active,folded,gesture,scale=1,reduced,facing='right',gaze=0}:{id:number,active:boolean,folded:boolean,gesture:string,scale?:number,reduced:boolean,facing?:'left'|'right'|'front'|'back',gaze?:number}){
 const frontal=facing==='front',back=facing==='back';
 const {botSkin}=useAppearance();const people=BOT_SKINS[botSkin].people;const look:BotLook=people[id%people.length];const head=useRef(new Animated.Value(0)).current,hand=useRef(new Animated.Value(0)).current,ponder=useRef(new Animated.Value(0)).current;
 useEffect(()=>{if(reduced){ponder.setValue(0);return;}if(!active||folded){Animated.timing(ponder,{toValue:0,duration:650,useNativeDriver:Platform.OS!=='web'}).start();return;}const a=Animated.loop(Animated.sequence([Animated.delay(180+id*70),Animated.timing(ponder,{toValue:1,duration:1100,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'}),Animated.delay(350),Animated.timing(ponder,{toValue:0,duration:1350,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'})]));a.start();return()=>a.stop()},[active,folded,reduced,ponder,id]);
 const armMotion=Animated.add(hand,Animated.multiply(ponder,.11)).interpolate({inputRange:[0,1],outputRange:[0,1],extrapolate:'clamp'});
 const previousGesture=useRef(gesture);
 useEffect(()=>{
  if(reduced){head.stopAnimation();head.setValue(0);return;}
  if(!active||folded)return;
  head.stopAnimation();
  Animated.sequence([Animated.timing(head,{toValue:1,duration:650,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'}),Animated.timing(head,{toValue:0,duration:800,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'})]).start();
 },[active,reduced,folded,head]);
 useEffect(()=>{
  const previous=previousGesture.current;previousGesture.current=gesture;
  if(reduced){hand.stopAnimation();hand.setValue(0);return;}
  if(previous===gesture)return;
  const old=previous.split(':'),next=gesture.split(':');
  const reach=Number(next[0])>Number(old[0])?1:folded&&old[1]==='false'?.18:next[2]!==old[2]?.2:0;
  if(!reach)return;
  hand.stopAnimation();
  Animated.sequence([Animated.timing(hand,{toValue:reach,duration:550,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'}),Animated.delay(200),Animated.timing(hand,{toValue:0,duration:420,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'})]).start();
 },[gesture,reduced,folded,hand]);
 useEffect(()=>()=>{head.stopAnimation();hand.stopAnimation()},[head,hand]);
 return <View accessible={false} importantForAccessibility="no-hide-descendants" style={{width:84*scale,height:88*scale,opacity:folded?.8:1}}><View style={{width:84,height:88,position:'absolute',left:(84*scale-84)/2,top:(88*scale-88)/2,transform:[{scale},{scaleX:facing==='left'?-1:1}]}}>
 <View style={[a.chair,{backgroundColor:'#283731'}]}/>
 {look.long&&<View style={{position:'absolute',left:27,top:12,width:28,height:42,borderRadius:15,backgroundColor:look.hair}}/>}
 <View style={[a.torso,{backgroundColor:look.shirt}]}/>
 <View style={[a.neck,{backgroundColor:look.skin}]}/>
 <Animated.View style={{position:'absolute',left:23,top:8,width:40,height:40,transform:[{rotate:Animated.add(head,ponder).interpolate({inputRange:[0,1,2],outputRange:folded?['2deg','2deg','2deg']:back?['0deg','-1deg','0deg']:['0deg','2deg','-1deg']})},{translateY:head.interpolate({inputRange:[0,1],outputRange:[0,.8]})}]}}>
 {frontal||back?<>
 <View style={{position:'absolute',left:7,top:17,width:28,height:9,borderRadius:5,backgroundColor:look.skin}}/>
 <View style={[a.face,{left:10,backgroundColor:look.skin}]}/>
 <View style={{position:'absolute',left:9,top:2,width:27,height:back?33:14,borderTopLeftRadius:15,borderTopRightRadius:15,borderBottomLeftRadius:back?12:4,borderBottomRightRadius:back?12:5,backgroundColor:look.hair}}/>
 {back&&look.long&&<View style={{position:'absolute',left:13,top:24,width:20,height:21,borderRadius:9,backgroundColor:look.hair}}/>}
 {frontal&&<><View style={[a.eye,{left:16+gaze,top:21}]}/><View style={[a.eye,{left:27+gaze,top:21}]}/><View style={{position:'absolute',left:22+gaze,top:24,width:3,height:4,borderRadius:2,backgroundColor:'#624533',opacity:.35}}/><View style={{position:'absolute',left:20,top:31,width:7,height:1,borderRadius:1,backgroundColor:'#634233',opacity:.5}}/></>}
 </>:<><View style={[a.face,{backgroundColor:look.skin}]}/><View style={[a.nose,{backgroundColor:look.skin}]}/><View style={[a.ear,{backgroundColor:look.skin}]}/><View style={[a.hair,{backgroundColor:look.hair,borderBottomRightRadius:look.long?4:14}]}/><View style={{position:'absolute',left:8,top:10,width:8,height:19,borderRadius:4,backgroundColor:look.hair}}/><View style={a.eye}/></>}
 {look.bun&&<View style={{position:'absolute',left:back?14:5,top:-3,width:17,height:17,borderRadius:10,backgroundColor:look.hair}}/>}
 {look.beard&&!back&&<View style={{position:'absolute',left:frontal?12:14,top:27,width:frontal?23:18,height:10,borderBottomLeftRadius:10,borderBottomRightRadius:10,backgroundColor:look.hair,opacity:.8}}/>}
 {look.glasses&&!back&&<View style={{position:'absolute',left:frontal?12:18,top:17,flexDirection:'row',alignItems:'center'}}><View style={{width:10,height:9,borderWidth:1.5,borderColor:'#352E27',borderRadius:3}}/><View style={{width:3,height:1,backgroundColor:'#352E27'}}/>{frontal&&<View style={{width:10,height:9,borderWidth:1.5,borderColor:'#352E27',borderRadius:3}}/>}</View>}
 </Animated.View>
 {frontal&&<AvatarArm shoulder={{x:30,y:48}} rest={{x:36,y:76}} reach={{x:36,y:76}} bend={1} motion={armMotion} skin={look.skin} shirt={look.shirt} far/>}
 <AvatarArm shoulder={frontal?{x:54,y:48}:{x:48,y:47}} rest={frontal?{x:48,y:76}:{x:61,y:71}} reach={frontal?{x:54,y:83}:{x:78,y:67}} bend={frontal?-1:1} motion={armMotion} skin={look.skin} shirt={look.shirt}/>
 </View></View>;
}

export function BlackjackDealer({round,cards,finished}:{round:number,cards:number,finished:boolean}){
 const reduced=useReducedMotion();
 return <View accessible accessibilityLabel="Rowan, your blackjack dealer" style={{alignItems:'center',marginTop:3,marginBottom:4}}>
 <Person id={0} active={round>0&&!finished} folded={false} facing="front" scale={.9} reduced={reduced} gesture={`${cards}:false:${round}:${finished}`}/>
 <Text style={{fontSize:10,fontWeight:'700',color:'#F0E6CC',marginTop:-3}}>ROWAN · DEALER</Text>
 </View>;
}

const DENOMS=[{value:1000,color:'#303B39'},{value:100,color:'#314D47'},{value:25,color:'#A2674B'},{value:5,color:'#B14D41'},{value:1,color:'#C4BA9E'}];
export function ChipPile({amount,small=false,organized=false,chipSize}:{amount:number,small?:boolean,organized?:boolean,chipSize?:number}){
 const {chipSkin}=useAppearance(),look=CHIP_SKINS[chipSkin];
 let left=Math.max(0,Math.floor(amount));const piles=DENOMS.map((base,index)=>{const d={...base,color:look.colors[index]};const count=Math.floor(left/d.value);left%=d.value;return{...d,count}}).filter(d=>d.count).sort((a,b)=>b.value-a.value);
 const size=chipSize??(small?17:25);
 return <View accessible={false} importantForAccessibility="no-hide-descendants" style={{flexDirection:'row',alignItems:'flex-end',gap:organized?5:small?3:4,minHeight:size}}>{piles.slice(0,organized?5:small?3:5).map(d=>{
  const layers=Math.min(d.count,4),rise=small?2:3,stackHeight=size+(organized?3:layers-1)*rise;
  return <View key={d.value} style={{alignItems:'center'}}><View style={{width:size,height:stackHeight}}>
   {Array.from({length:layers},(_,i)=><View key={i} style={{position:'absolute',bottom:i*rise,width:size,height:size,borderRadius:size/2,backgroundColor:d.color,borderWidth:1,borderColor:look.edge,boxShadow:'0 1px 2px #00000060',overflow:'hidden'}}>
    {(chipSkin==='classic'?[0,60,120]:[0,45,90,135]).map(angle=><View key={angle} style={{position:'absolute',left:0,top:size*.4,width:size,height:size*.17,backgroundColor:look.stripe,transform:[{rotate:`${angle}deg`}]}}/>)}
    <View style={{position:'absolute',left:size*.18,top:size*.18,width:size*.58,height:size*.58,borderRadius:size,backgroundColor:chipSkin==='ceramic'?'#FFFDF5':d.color,borderWidth:1,borderColor:look.edge,alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:Math.round(size*.28),lineHeight:Math.round(size*.38),color:chipSkin==='ceramic'?d.color:chipSkin==='gilded'?'#E9CD86':'#FFF5DA',fontWeight:'800'}}>{d.value>=1000?'1K':d.value}</Text></View>
    {chipSkin!=='classic'&&<View style={{position:'absolute',inset:size*.09,borderWidth:1,borderColor:chipSkin==='gilded'?look.edge:'#FFFDF5',borderRadius:size,opacity:.8}}/>}
   </View>)}
  </View>{organized&&<Text style={{color:'#E8D6A9',fontSize:small?8:10,fontWeight:'700',marginTop:3}}>{d.value>=1000?'1K':d.value}</Text>}</View>;
 })}</View>;
}

const positions=(n:number)=>{
 if(n===1)return[{x:50,y:3}];
 if(n===2)return[{x:24,y:7},{x:76,y:7}];
 if(n===3)return[{x:17,y:30},{x:50,y:2},{x:83,y:30}];
 if(n===4)return[{x:15,y:45},{x:28,y:3},{x:72,y:3},{x:85,y:45}];
 return[{x:14,y:43},{x:22,y:2},{x:50,y:0},{x:78,y:2},{x:86,y:43}];
};

function ThoughtBubble({name}:{name:string}){
 const [text,setText]=useState('Thinking…'),pulse=useRef(new Animated.Value(.55)).current,reduced=useReducedMotion();
 useEffect(()=>{const a=setTimeout(()=>setText('Considering…'),1350),b=setTimeout(()=>setText('One moment…'),2300);return()=>{clearTimeout(a);clearTimeout(b)}},[]);
 useEffect(()=>{if(reduced)return;const a=Animated.loop(Animated.sequence([Animated.timing(pulse,{toValue:1,duration:850,useNativeDriver:Platform.OS!=='web'}),Animated.timing(pulse,{toValue:.55,duration:850,useNativeDriver:Platform.OS!=='web'})]));a.start();return()=>a.stop()},[pulse,reduced]);
 return <Animated.View accessibilityLabel={`${name}: ${text}`} style={{position:'absolute',top:-9,right:-12,zIndex:7,backgroundColor:'#142D24',borderWidth:1,borderColor:'#A08E5C',borderRadius:12,paddingHorizontal:7,paddingVertical:4,opacity:reduced?1:pulse}}><Text style={{fontSize:8,color:'#F0DDA6',fontWeight:'600'}}>{text}</Text></Animated.View>;
}

type Transfer={id:string,amount:number,from:{x:number,y:number},to:{x:number,y:number},delay:number};
function FlyingChips({event,reduced}:{event:Transfer,reduced:boolean}){
 const progress=useRef(new Animated.Value(reduced?1:0)).current;
 useEffect(()=>{if(reduced)return;const a=Animated.sequence([Animated.delay(event.delay),Animated.timing(progress,{toValue:1,duration:900,easing:Easing.inOut(Easing.cubic),useNativeDriver:Platform.OS!=='web'})]);a.start();return()=>a.stop()},[progress,reduced]);
 return <Animated.View pointerEvents="none" style={{position:'absolute',left:0,top:0,alignItems:'center',opacity:progress.interpolate({inputRange:[0,.08,.88,1],outputRange:[0,1,1,0]}),transform:[{translateX:progress.interpolate({inputRange:[0,1],outputRange:[event.from.x-20,event.to.x-20]})},{translateY:progress.interpolate({inputRange:[0,1],outputRange:[event.from.y,event.to.y]})}]}}><ChipPile amount={event.amount} chipSize={19}/><Text style={{fontSize:9,fontWeight:'800',color:'#FFE8A7',backgroundColor:'#1B3027',borderRadius:4,paddingHorizontal:3}}>{event.amount.toLocaleString()}</Text></Animated.View>;
}
function ChipTransfers({game,width,height,reduced}:{game:Game,width:number,height:number,reduced:boolean}){
 const [events,setEvents]=useState<Transfer[]>([]),previous=useRef({hand:game.handNumber,paid:game.players.map(p=>p.contributed),stacks:game.players.map(p=>p.stack),done:!!game.result});
 const stamp=JSON.stringify([game.handNumber,game.players.map(p=>[p.contributed,p.stack]),game.result?.payouts]);
 useEffect(()=>{const before=previous.current,next={hand:game.handNumber,paid:game.players.map(p=>p.contributed),stacks:game.players.map(p=>p.stack),done:!!game.result};previous.current=next;if(reduced)return;
  const places=positions(game.players.length-1),point=(id:number)=>id===0?{x:width/2,y:height-37}:{x:places[id-1].x/100*width,y:places[id-1].y/100*height+(width>=760?150:108)},pot={x:width/2,y:height*.48};const moves:Transfer[]=[];
  if(before.hand===game.handNumber){for(const p of game.players){const delta=p.contributed-(before.paid[p.id]??0);if(delta>0)moves.push({id:`${stamp}:bet:${p.id}`,amount:delta,from:point(p.id),to:pot,delay:moves.length*110});}
   if(game.result&&!before.done)for(const p of game.players){const amount=game.result.payouts[p.id]??Math.max(0,p.stack-(before.stacks[p.id]??p.stack));if(amount>0)moves.push({id:`${stamp}:win:${p.id}`,amount,from:pot,to:point(p.id),delay:moves.length*150});}
  }
  setEvents(moves);if(!moves.length)return;const timer=setTimeout(()=>setEvents([]),1100+moves.length*150);return()=>clearTimeout(timer);
 },[stamp,reduced,width,height]);
 return <View pointerEvents="none" style={{position:'absolute',inset:0,zIndex:35}}>{events.map(event=><FlyingChips key={event.id} event={event} reduced={reduced}/>)}</View>;
}

function Seat({player,active,dealer,done,x,y,sceneWidth,sceneHeight,reduced,bb,large,handNumber,house=false,flight,botStyle,chipless=false}:{player:Player,active:boolean,dealer:boolean,done:boolean,x:number,y:number,sceneWidth:number,sceneHeight:number,reduced:boolean,bb:boolean,large:boolean,handNumber:number,chipless?:boolean,house?:boolean,flight?:DealFlight,botStyle?:import('./botPersonality').BotStyle}){
 const [cardsExpanded,setCardsExpanded]=useState(false);
 const fly=useRef(new Animated.Value(1)).current;const prev=useRef(player.bet);const previousHand=useRef(handNumber);
 useEffect(()=>{
  if(previousHand.current!==handNumber){previousHand.current=handNumber;prev.current=player.bet;fly.stopAnimation();fly.setValue(1);return;}
  const delta=player.bet-prev.current;prev.current=player.bet;
  if(reduced){fly.stopAnimation();fly.setValue(1);return;}
  if(delta<=0)return;
  fly.stopAnimation();fly.setValue(0);
  Animated.timing(fly,{toValue:1,duration:420,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'}).start();
 },[player.bet,handNumber,reduced,fly]);
 useEffect(()=>()=>fly.stopAnimation(),[fly]);
 const width=large?134:91,scale=large?.95:.65;
 const show=done&&!player.folded,exposed=player.exposed;
 return <View style={{position:'absolute',left:`${x}%`,top:`${y}%`,width,marginLeft:-width/2,alignItems:'center',zIndex:cardsExpanded?20:5}}>
 {active&&<ThoughtBubble name={player.name}/>}
 <View style={[t.avatarGlow,active&&{borderColor:'#EAC26A',backgroundColor:'#E2C98922'},large&&{width:86,height:86}]}><Person id={player.id} facing={y<15?'front':x<50?'right':'left'} gaze={x<40?2:x>60?-2:0} active={active} folded={player.folded} gesture={`${player.bet}:${player.folded}:${player.cards.length}`} scale={scale} reduced={reduced}/></View>
 <View style={[t.nameplate,active&&{borderColor:'#E9C574'},large&&{paddingHorizontal:12}]}><Text numberOfLines={1} style={[t.seatName,large&&{fontSize:13}]}>{player.name}{dealer?'  D':''}</Text>{!house&&<Text accessibilityLabel={`${player.name} has ${player.stack} ${chipless?'points':'chips'}`}  style={[t.chipAmount,large&&{fontSize:15}]}>{player.stack.toLocaleString()}<Text style={{fontSize:8,color:'#BFCBBE'}}>{chipless?' pts':' chips'}</Text></Text>}{house&&<Text style={t.bb}>DEALER BOT</Text>}{bb&&<Text style={t.bb}>{Number((player.stack/20).toFixed(1))} BB</Text>}</View>
 {!house&&<Text style={{fontSize:7,color:'#D8D9BD',marginTop:1}}>{personality(player.id,botStyle).name}</Text>}{player.lastAction&&<View style={{backgroundColor:'#EFDFB1',paddingHorizontal:5,paddingVertical:2,borderRadius:5,marginTop:2}}><Text accessibilityLabel={`${player.name}: ${player.lastAction}`} numberOfLines={1} style={{fontSize:8,fontWeight:'700',color:'#263B2E'}}>{player.lastAction}</Text></View>}
 {!house&&!chipless&&<View style={{alignItems:'center',marginTop:3}}><ChipPile amount={player.stack} small={!large}/></View>}
 {!player.folded&&<TapCards cards={player.cards.slice(0,!show&&!exposed.length&&player.cards.length>7?3:undefined).map((card,i)=>({card,hidden:!show&&!exposed.includes(i)}))} label={`${player.name}'s cards`} resetKey={handNumber} scale={large?1:.7} availableWidth={Math.min(280,sceneWidth-24)} anchor={x<30?'left':x>70?'right':'center'} onExpandedChange={setCardsExpanded} flight={flight}/>}
 {player.cards.length>7&&!show&&!exposed.length&&<Text style={t.bb}>{player.cards.length} cards</Text>}
 {player.folded?<Text style={t.folded}>FOLDED</Text>:player.allIn?<Text style={t.betAmount}>ALL IN</Text>:player.bet>0?<Animated.View style={{flexDirection:'row',alignItems:'center',gap:3,marginTop:2,transform:[{scale:fly.interpolate({inputRange:[0,.45,1],outputRange:[1,1.08,1]})}]}}><ChipPile amount={player.bet} small/><Text accessibilityLabel={`${player.name} bet ${player.bet} chips`} style={t.betAmount}>{player.bet.toLocaleString()}</Text></Animated.View>:null}
 </View>;
}

export default function TableScene({game,bb,discards,onDiscards,canDraw,scene,handPlay}:{game:Game,bb:boolean,discards:number[],onDiscards:(cards:number[])=>void,canDraw:boolean,handPlay?:TableHandPlay,scene?:{chipless?:boolean,handLabel?:string,upcard?:Card,hideCounter?:boolean,counterLabel?:string,counterText?:string,centerMessage?:string,hidePotChips?:boolean,houseSeat?:number,phase?:SessionPhase,opening?:boolean,stockCount?:number,stockTotal?:number,boardSeats?:number[],dealFromSeat?:number}}){
 const {width,height}=useWindowDimensions(),large=width>=760,reduced=useReducedMotion();
 const sceneWidth=Math.min(large?980:width-28,1120),sceneHeight=large?540:handPlay?.active&&game.players[0].cards.length>6?Math.min(470,Math.max(430,height*.52)):Math.min(450,Math.max(370,height*.49));
 const [communityExpanded,setCommunityExpanded]=useState(false);
 const places=positions(game.players.length-1),you=game.players[0],done=!!game.result;
 const deckX=sceneWidth*.32,deckY=sceneHeight*.27,phase=scene?.phase,moving=!!phase&&phase!=='thinking';
 const total=scene?.stockTotal??deckCapacity(game.settings.variant),stock=scene?.stockCount??game.deck.length;
 const seatPoint=(id:number)=>id===0?{x:sceneWidth/2,y:sceneHeight-87}:{x:places[id-1].x/100*sceneWidth,y:places[id-1].y/100*sceneHeight+(large?157:125)};
 const flight=(id:number):DealFlight=>({x:(scene?.dealFromSeat!==undefined?seatPoint(scene.dealFromSeat).x:deckX+15)-seatPoint(id).x,y:(scene?.dealFromSeat!==undefined?seatPoint(scene.dealFromSeat).y:deckY+20)-seatPoint(id).y,seat:id,stride:game.players.length,round:game.handNumber,opening:!!scene?.opening,enabled:moving});
 const collection=useRef(new Animated.Value(1)).current;
 useEffect(()=>{collection.setValue(1);if(phase!=='collecting'||reduced)return;const a=Animated.sequence([Animated.delay(1050),Animated.timing(collection,{toValue:0,duration:350,easing:Easing.inOut(Easing.sin),useNativeDriver:Platform.OS!=='web'})]);a.start();return()=>a.stop()},[phase,reduced,collection]);
 const manyCards=!!handPlay?.active&&you.cards.length>6;
 const centerY=sceneHeight*(handPlay?.active?(large?.32:manyCards?(width<360&&you.cards.length>12?.18:.27):.40):(large?.43:.49))+40;
 const boardFlight:DealFlight={x:deckX+15-sceneWidth/2,y:deckY+20-centerY,seat:0,stride:1,round:game.handNumber,opening:false,enabled:moving,sources:scene?.boardSeats?.map(id=>({x:seatPoint(id).x-sceneWidth/2,y:seatPoint(id).y-centerY}))};
 return <View style={[t.room,{height:sceneHeight,width:'100%'},Platform.OS==='web'&&!reduced?{transitionProperty:'height',transitionDuration:'520ms',transitionTimingFunction:'cubic-bezier(.4,0,.2,1)'} as any:undefined]}>
 <View pointerEvents="none" style={[t.floorLine,{left:'10%',transform:[{rotate:'-22deg'}]}]}/><View pointerEvents="none" style={[t.floorLine,{right:'10%',transform:[{rotate:'22deg'}]}]}/>
 <View style={[t.rail,{left:large?'9%':'4%',right:large?'9%':'4%',top:'19%',bottom:'12%',borderRadius:large?220:145,borderWidth:large?16:11}]}><View style={[t.felt,{borderRadius:large?200:130}]}><View style={t.innerLine}/><Text style={t.feltBrand}>RIVER  ♠  CLUB</Text></View></View>
 {!scene?.hideCounter&&<View pointerEvents="none" style={{position:'absolute',right:10,top:10,zIndex:60,backgroundColor:'#182A23',paddingHorizontal:12,paddingVertical:8,borderRadius:10,borderWidth:1,borderColor:'#69836B'}}><View><Text style={t.potLabel}>{scene?.counterLabel??(done?'POT AWARDED':'IN THE POT')}</Text><Text accessibilityLabel={scene?.chipless?`${scene.counterLabel}: ${scene.counterText}`:`Pot ${game.pot} chips`} style={[t.potAmount,large&&{fontSize:27}]}>{scene?.counterText??game.pot.toLocaleString()} {!scene?.counterText&&<Text style={{fontSize:10}}>chips</Text>}</Text>{bb&&<Text style={t.bb}>{Number((game.pot/20).toFixed(1))} BB</Text>}</View></View>}
 <View pointerEvents="none" style={{position:'absolute',left:deckX,top:deckY,zIndex:3}}><DrawDeck count={stock} total={total} round={game.handNumber} opening={!!scene?.opening} dealt={game.players.reduce((n,p)=>n+p.cards.length,0)} large={large}/></View>
 {scene?.upcard&&<View style={{position:'absolute',left:deckX+36,top:deckY,zIndex:4}}><TapCards cards={[{card:scene.upcard}]} label="trump indicator" resetKey={game.handNumber}/></View>}
 {game.players.slice(1).map((p,i)=><Seat key={p.id} player={p} active={game.turn===p.id&&!done&&(phase===undefined||phase==='thinking')} dealer={game.dealer===p.id} done={done} {...places[i]} sceneWidth={sceneWidth} sceneHeight={sceneHeight} reduced={reduced} bb={bb} large={large} handNumber={game.handNumber} house={scene?.houseSeat===p.id} botStyle={game.settings.botStyle} chipless={scene?.chipless} flight={flight(p.id)}/>)}
 <View style={[t.community,{top:handPlay?.active?(large?'32%':manyCards?(width<360&&you.cards.length>12?'18%':'27%'):'40%'):(large?'43%':'49%'),left:large?'28%':'21%',right:large?'28%':'21%',zIndex:communityExpanded?25:2},Platform.OS==='web'&&!reduced?{transitionProperty:'top',transitionDuration:'520ms',transitionTimingFunction:'cubic-bezier(.4,0,.2,1)'} as any:undefined]}><View style={{flexDirection:'row',gap:6,alignItems:'center',justifyContent:'center'}}>{!scene?.hidePotChips&&<ChipPile amount={game.pot} small={!large} organized/>}</View><Animated.View style={{flexDirection:'row',gap:large?6:4,marginTop:9,justifyContent:'center',opacity:collection,transform:[{translateY:collection.interpolate({inputRange:[0,1],outputRange:[-14,0]})}]}}>{game.board.length?<TapCards cards={game.board.map(card=>({card}))} label="community cards" resetKey={game.handNumber} scale={large?1.8:1.2} availableWidth={sceneWidth-24} onExpandedChange={setCommunityExpanded} flight={boardFlight}/> :<Text style={t.awaiting}>{scene?.centerMessage??(['stud','razz','stud8'].includes(game.gameType)?'Seven cards. Your best five.':game.gameType==='draw'?'Read the table. Make your draw.':'The next card changes everything.')}</Text>}</Animated.View></View>
 <View style={[t.youSeat,{bottom:large?4:1,width:large?420:Math.min(width-64,340),marginLeft:large?-210:-Math.min(width-64,340)/2}]}>
 <YourCards player={you} handNumber={game.handNumber} discards={discards} onDiscards={onDiscards} canDraw={canDraw} large={large} playMode={handPlay} flight={flight(0)}/>
 <View style={[t.youLabel,{marginTop:2,paddingVertical:4},game.turn===0&&!done&&{borderColor:'#EAC26A'}]}><View><Text style={t.seatName}>{scene?.handLabel??'YOU'}{game.dealer===0?'  ·  D':''}</Text><Text accessibilityLabel={`You have ${you.stack} ${scene?.chipless?'points':'chips'}`} style={t.chipAmount}>{you.stack.toLocaleString()} <Text style={{fontSize:9}}>{scene?.chipless?'points':'chips'}</Text></Text>{bb&&<Text style={t.bb}>{Number((you.stack/20).toFixed(1))} BB</Text>}</View>{!scene?.chipless&&<ChipPile amount={you.stack}/>}</View>{you.bet>0&&!done&&<Text style={t.yourBet}>Your bet  {you.bet.toLocaleString()} chips</Text>}
 </View>
 {!scene?.chipless&&<ChipTransfers game={game} width={sceneWidth} height={sceneHeight} reduced={reduced}/>}
 <View style={t.motionControl}><Text style={{fontSize:8,color:'#84988D'}}>{reduced?'REDUCED MOTION':'LIVE TABLE'}</Text><View style={{width:4,height:4,borderRadius:3,backgroundColor:'#9BB995'}}/></View>
 </View>;
}

const a=StyleSheet.create({chair:{position:'absolute',left:16,top:35,width:51,height:48,borderRadius:21,borderWidth:2,borderColor:'#465149'},torso:{borderWidth:1,borderColor:'#504334',position:'absolute',left:23,top:40,width:36,height:42,borderTopLeftRadius:18,borderTopRightRadius:16,borderBottomLeftRadius:6,borderBottomRightRadius:6},neck:{position:'absolute',left:36,top:32,width:13,height:18,borderRadius:5},face:{position:'absolute',left:10,top:5,width:25,height:31,borderTopLeftRadius:14,borderTopRightRadius:12,borderBottomLeftRadius:13,borderBottomRightRadius:10},nose:{position:'absolute',left:30,top:19,width:9,height:8,borderRadius:3,transform:[{rotate:'15deg'}]},ear:{position:'absolute',left:8,top:20,width:7,height:10,borderRadius:5},hair:{position:'absolute',left:8,top:2,width:28,height:17,borderTopLeftRadius:16,borderTopRightRadius:14,borderBottomLeftRadius:4},eye:{position:'absolute',left:29,top:17,width:2.5,height:2.5,borderRadius:2,backgroundColor:'#30271E'},upperArm:{position:'absolute',left:45,top:44,width:15,height:27,borderRadius:9,transform:[{rotate:'-35deg'}]}});
const t=StyleSheet.create({room:{backgroundColor:'#1B2B26',borderRadius:24,overflow:'hidden',borderWidth:1,borderColor:'#34463C',maxWidth:980,alignSelf:'center'},floorLine:{position:'absolute',top:0,width:1,height:'100%',backgroundColor:'#516448',opacity:.1},rail:{position:'absolute',borderColor:'#71614C',backgroundColor:'#29382E',boxShadow:'0 10px 15px #00000055'},felt:{position:'absolute',inset:0,backgroundColor:'#315B46',borderWidth:2,borderColor:'#D6BD7C66',overflow:'hidden'},innerLine:{position:'absolute',inset:13,borderWidth:1,borderColor:'#B5C39333',borderRadius:180},feltBrand:{position:'absolute',top:'25%',width:'100%',textAlign:'center',fontSize:8,color:'#B6C29D',letterSpacing:3,fontWeight:'700',opacity:.65},avatarGlow:{width:62,height:60,justifyContent:'center',alignItems:'center',borderWidth:1.5,borderColor:'transparent',borderRadius:44},nameplate:{paddingHorizontal:7,paddingVertical:4,backgroundColor:'#172A23',borderWidth:1,borderColor:'#597261',borderRadius:8,minWidth:75,alignItems:'center'},seatName:{fontSize:10,color:'#F0E6CC',fontWeight:'700'},chipAmount:{fontSize:12,color:'#F6D887',fontWeight:'800',marginTop:1},bb:{fontSize:9,color:'#BECDBA',textAlign:'center'},betAmount:{fontSize:10,color:'#FFE3A0',fontWeight:'800'},folded:{fontSize:8,color:'#ADBAAC',marginTop:4,letterSpacing:1},community:{position:'absolute',zIndex:2,alignItems:'center'},potLabel:{fontSize:7,letterSpacing:1.4,fontWeight:'700',color:'#C4D3BC'},potAmount:{fontSize:20,color:'#FFE0A0',fontWeight:'800'},awaiting:{fontSize:8,textAlign:'center',color:'#C0CCB3',maxWidth:130,lineHeight:13},youSeat:{position:'absolute',left:'50%',width:170,marginLeft:-85,alignItems:'center',zIndex:6},youLabel:{backgroundColor:'#182A23',borderWidth:1,borderColor:'#69836B',borderRadius:10,paddingHorizontal:12,paddingVertical:6,flexDirection:'row',alignItems:'center',gap:12,marginTop:-13},yourBet:{fontSize:9,fontWeight:'600',color:'#EED49A',marginTop:3},motionControl:{position:'absolute',left:11,bottom:10,flexDirection:'row',alignItems:'center',gap:4}});






