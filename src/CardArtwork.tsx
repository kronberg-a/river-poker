import React from 'react';
import {Text,View} from 'react-native';
import type {Card} from './engine';
import {cardText} from './engine';
import {useAppearance,useCardSkin} from './Appearance';

/** Code-native court illustration, shared by every game and both card sizes. */
function CourtFigure({rank,suit,size,noir}:{rank:number,suit:Card['suit'],size:number,noir:boolean}){
 const gold=noir?'#D8BC78':'#CBA04E',robe=noir?'#667C69':rank===12?'#526C50':'#8F363B',skin=noir?'#D8C4A3':'#E7BC91',hair=rank===12?'#50362A':rank===13?'#715040':'#362D25';
 return <View style={{width:size,height:size*1.44,position:'relative'}}>
 <View style={{position:'absolute',left:size*.09,top:size*.17,width:size*.82,height:size*1.12,borderWidth:1,borderColor:gold,borderRadius:noir?1:size*.32,backgroundColor:noir?'#354139':'#F2DEAF'}}/>
 {rank===12&&<View style={{position:'absolute',left:size*.28,top:size*.28,width:size*.46,height:size*.68,borderRadius:size*.22,backgroundColor:hair}}/>}
 <View style={{position:'absolute',left:size*.17,top:size*.76,width:size*.68,height:size*.54,borderTopLeftRadius:size*.27,borderTopRightRadius:size*.27,backgroundColor:robe,borderWidth:1,borderColor:gold}}/>
 <View style={{position:'absolute',left:size*.44,top:size*.63,width:size*.15,height:size*.2,backgroundColor:skin}}/>
 <View style={{position:'absolute',left:size*.33,top:size*.31,width:size*.36,height:size*.43,borderRadius:noir?size*.06:size*.16,backgroundColor:skin}}/>
 <View style={{position:'absolute',left:size*.31,top:size*.29,width:size*.4,height:size*.12,borderTopLeftRadius:size*.12,borderTopRightRadius:size*.12,backgroundColor:hair}}/>
 {rank===13&&<View style={{position:'absolute',left:size*.38,top:size*.59,width:size*.26,height:size*.19,borderBottomLeftRadius:size*.12,borderBottomRightRadius:size*.12,backgroundColor:hair}}/>}
 <View style={{position:'absolute',left:size*.39,top:size*.48,width:Math.max(1,size*.035),height:Math.max(1,size*.035),borderRadius:2,backgroundColor:'#302B22'}}/>
 <View style={{position:'absolute',left:size*.59,top:size*.48,width:Math.max(1,size*.035),height:Math.max(1,size*.035),borderRadius:2,backgroundColor:'#302B22'}}/>
 {rank===11?<><View style={{position:'absolute',left:size*.25,top:size*.22,width:size*.5,height:size*.13,borderTopLeftRadius:size*.12,borderTopRightRadius:size*.12,backgroundColor:robe,borderBottomWidth:2,borderColor:gold}}/><View style={{position:'absolute',left:size*.61,top:size*.08,width:size*.07,height:size*.2,backgroundColor:gold,transform:[{rotate:'22deg'}]}}/></>:<><View style={{position:'absolute',left:size*.29,top:size*.19,width:size*.44,height:size*.13,backgroundColor:gold}}/>{[.3,.47,.64].map((x,i)=><View key={i} style={{position:'absolute',left:size*x,top:size*(i===1?.08:.12),width:size*.1,height:size*.12,backgroundColor:gold,transform:[{rotate:'45deg'}]}}/>)}</>}
 <View style={{position:'absolute',left:size*.46,top:size*.79,width:size*.08,height:size*.46,backgroundColor:gold}}/>
 <View style={{position:'absolute',left:size*.23,top:size*.91,width:size*.54,height:size*.035,backgroundColor:gold,transform:[{rotate:'-20deg'}]}}/>
 <Text style={{position:'absolute',left:size*.36,bottom:size*.16,fontSize:size*.28,lineHeight:size*.34,color:gold,textAlign:'center'}}>{suit}</Text>
 </View>;
}

export default function CardArtwork({card,width,height,hidden=false,expanded=false,inline=false,faceWidth,exposed=false}:{card:Card,width:number,height:number,hidden?:boolean,expanded?:boolean,inline?:boolean,faceWidth?:number,exposed?:boolean}){
 const {cardSkin}=useAppearance(),theme=useCardSkin();
 const red=['♥','♦'].includes(card.suit),ink=red?theme.red:theme.ink,portrait=cardSkin!=='classic'&&[11,12,13].includes(card.rank)&&width>=32;
 const visible=faceWidth??width,pad=expanded?5:3;
 let rank=expanded?Math.min(27,Math.max(16,Math.floor((visible-8)/1.1))):Math.min(width<=30?15:19,Math.floor(width*.45));
 let suit=expanded?Math.min(34,Math.max(20,visible-8)):Math.min(width<=30?19:25,Math.floor(width*.56));
 if(portrait){rank=Math.min(rank,expanded?20:Math.max(10,Math.floor(width*.29)));suit=Math.min(suit,expanded?20:Math.max(11,Math.floor(width*.31)));}
 return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{position:'absolute',inset:0,overflow:'hidden',borderRadius:5}}>
 {hidden?<><View style={{position:'absolute',inset:0,backgroundColor:theme.back}}/>{cardSkin!=='classic'&&<><View style={{position:'absolute',inset:width*.09,borderWidth:1,borderColor:theme.backInk,borderRadius:cardSkin==='royal'?3:0}}/><View style={{position:'absolute',left:width*.25,top:height*.33,width:width*.5,height:width*.5,borderWidth:1,borderColor:theme.backInk,transform:[{rotate:'45deg'}]}}/></>}<Text style={{position:'absolute',width:'100%',top:height*.5-width*.25,textAlign:'center',fontSize:width*.5,lineHeight:width*.6,color:theme.backInk}}>{cardSkin==='royal'?'♔':cardSkin==='midnight'?'♦':'✳'}</Text></>:<>
 {cardSkin!=='classic'&&width>=32&&<View style={{position:'absolute',inset:3,borderWidth:cardSkin==='midnight'?1:.5,borderColor:theme.accent,opacity:.55,borderRadius:3}}/>}
 {portrait&&<View style={{position:'absolute',right:width*.05,top:height*.17}}><CourtFigure rank={card.rank} suit={card.suit} size={width*.57} noir={cardSkin==='midnight'}/></View>}
 {inline&&width<32?<Text numberOfLines={1} style={{position:'absolute',left:1,right:1,top:(height-width*.63)/2,textAlign:'center',fontSize:Math.min(width*.47,(width-4)/(cardText(card).length*.65)),lineHeight:width*.63,fontWeight:'800',color:ink}}>{cardText(card)}</Text>:<><Text numberOfLines={1} style={{position:'absolute',top:pad,left:pad,fontSize:rank,lineHeight:Math.ceil(rank*1.08),fontWeight:'800',fontFamily:cardSkin==='royal'?'Georgia':undefined,color:ink}}>{({15:'★',14:'A',13:'K',12:'Q',11:'J'} as Record<number,string>)[card.rank]||card.rank}</Text><Text numberOfLines={1} style={{position:'absolute',bottom:pad,left:pad,fontSize:suit,lineHeight:Math.ceil(suit*1.08),color:ink}}>{card.suit}</Text></>}
 {exposed&&(expanded?<Text style={{position:'absolute',bottom:2,right:3,color:theme.ink,fontSize:8}}>EXPOSED</Text>:<View style={{position:'absolute',bottom:3,right:3,width:4,height:4,borderRadius:2,backgroundColor:theme.ink}}/>)}
 </>}
 </View>;
}
