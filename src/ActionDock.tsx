import React from 'react';
import {Platform,ScrollView,View,useWindowDimensions} from 'react-native';
export default function ActionDock({children}:{children:React.ReactNode}){
 const {width,height}=useWindowDimensions(),fixed=Platform.OS==='web'&&width<760;
 return <View style={fixed?{position:'fixed' as any,bottom:0,left:0,right:0,zIndex:90,paddingHorizontal:10,paddingTop:5,paddingBottom:8,backgroundColor:'#F6F4EF',borderTopWidth:1,borderColor:'#D6DED1',boxShadow:'0 -4px 16px #152E2420'}:undefined}>
  {fixed?<ScrollView style={{maxHeight:height*.36}} keyboardShouldPersistTaps="handled">{children}</ScrollView>:children}
 </View>;
}
