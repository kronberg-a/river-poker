import React from 'react';
import {View,Text,Pressable} from 'react-native';
import {CARD_SKINS,CHIP_SKINS,useAppearance,useCardSkin,type CardSkin,type ChipSkin} from './Appearance';
import CardArtwork from './CardArtwork';
import {ChipPile} from './TableScene';
import type {Card} from './engine';
export default function SkinsScreen(){
 const {cardSkin,chipSkin,setCardSkin,setChipSkin}=useAppearance(),theme=useCardSkin();
 const button=(title:string,selected:boolean,onPress:()=>void)=><Pressable key={title} accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={{minHeight:44,paddingHorizontal:16,paddingVertical:12,borderRadius:9,backgroundColor:selected?'#244D3C':'#E5EDE5',borderWidth:1,borderColor:selected?'#244D3C':'#CAD5C8'}}><Text style={{fontWeight:'700',fontSize:13,color:selected?'white':'#244D3C'}}>{title}{selected?' ✓':''}</Text></Pressable>;
 const cards:Card[]=[{rank:13,suit:'♠'},{rank:12,suit:'♥'},{rank:11,suit:'♣'},{rank:14,suit:'♦'}];
 return <View style={{gap:18,maxWidth:800,width:'100%',alignSelf:'center'}}><View><Text style={{fontSize:30,fontWeight:'700',color:'#244D3C',letterSpacing:-1}}>Make it yours.</Text><Text style={{fontSize:13,color:'#737B75',marginTop:7,lineHeight:20}}>Card and chip skins apply to every table. Your choices are saved on this device.</Text></View>
 <View style={{backgroundColor:'white',padding:16,borderRadius:16,borderWidth:1,borderColor:'#E1E4DC',gap:13}}><Text style={{fontSize:20,fontWeight:'700',color:'#252B29'}}>Cards</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}>{(Object.keys(CARD_SKINS) as CardSkin[]).map(id=>button(CARD_SKINS[id].name,cardSkin===id,()=>setCardSkin(id)))}</View><Text style={{fontSize:12,color:'#737B75'}}>{CARD_SKINS[cardSkin].description}</Text>
 <View style={{backgroundColor:'#315B46',borderRadius:15,paddingVertical:23,flexDirection:'row',gap:7,justifyContent:'center'}}>{cards.map((card,i)=><View key={i} accessibilityLabel={i===3?'Selected card back':`${CARD_SKINS[cardSkin].name} ${['King of spades','Queen of hearts','Jack of clubs'][i]}`} style={{width:62,height:87,borderRadius:6,borderWidth:1,borderColor:theme.border,backgroundColor:theme.face,boxShadow:'0 3px 5px #00000040'}}><CardArtwork card={card} width={62} height={87} expanded hidden={i===3}/></View>)}</View></View>
 <View style={{backgroundColor:'white',padding:16,borderRadius:16,borderWidth:1,borderColor:'#E1E4DC',gap:13}}><Text style={{fontSize:20,fontWeight:'700',color:'#252B29'}}>Chips</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}>{(Object.keys(CHIP_SKINS) as ChipSkin[]).map(id=>button(CHIP_SKINS[id].name,chipSkin===id,()=>setChipSkin(id)))}</View><Text style={{fontSize:12,color:'#737B75'}}>{CHIP_SKINS[chipSkin].description}</Text>
 <View style={{backgroundColor:'#315B46',borderRadius:15,paddingVertical:24,flexDirection:'row',justifyContent:'space-evenly'}}>{[1000,100,25,5,1].map(value=><View key={value} style={{alignItems:'center',gap:8}}><ChipPile amount={value} chipSize={39}/><Text style={{fontSize:12,fontWeight:'700',color:'#F5E7BF'}}>{value.toLocaleString()}</Text></View>)}</View></View>
 </View>;
}
