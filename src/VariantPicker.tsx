import React from 'react';
import {View,Text,Pressable} from 'react-native';
import {variantsFor,variantInfo} from './gameVariants';
export default function VariantPicker({kind,value,onChange}:{kind:string,value:string,onChange:(id:string)=>void}){
 const options=variantsFor(kind);if(options.length<2)return null;
 return <View style={{gap:8,marginBottom:14}}><Text style={{fontSize:10,fontWeight:'700',letterSpacing:1,color:'#737B75'}}>GAME VARIANT</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>{options.map(v=><Pressable key={v.id} accessibilityRole="button" accessibilityLabel={`Variant: ${v.name}`} accessibilityState={{selected:value===v.id}} onPress={()=>onChange(v.id)} style={{minHeight:42,paddingVertical:10,paddingHorizontal:12,borderWidth:1,borderRadius:8,borderColor:value===v.id?'#244D3C':'#D6DDD1',backgroundColor:value===v.id?'#244D3C':'#F4F5EF'}}><Text style={{fontSize:12,fontWeight:'600',color:value===v.id?'white':'#244D3C'}}>{v.name}</Text></Pressable>)}</View><Text style={{fontSize:11,lineHeight:17,color:'#647369'}}>{variantInfo(kind,value)?.summary}</Text></View>;
}
