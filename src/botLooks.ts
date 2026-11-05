export type BotLook={skin:string,hair:string,shirt:string,long:boolean,bun?:boolean,glasses?:boolean,beard?:boolean};
export const BOT_SKINS={
 club:{name:'Club regulars',description:'The familiar faces of River Club.',people:[
  {skin:'#C58E65',hair:'#30251F',shirt:'#E7E7DA',long:false},
  {skin:'#754A37',hair:'#201D1B',shirt:'#F2E8CF',long:false},
  {skin:'#E3B99B',hair:'#6B3F29',shirt:'#EFA1A1',long:true},
  {skin:'#B47C53',hair:'#B79961',shirt:'#F3D568',long:false},
  {skin:'#97644B',hair:'#35281F',shirt:'#EEE5CA',long:true},
  {skin:'#EFD0B4',hair:'#97958B',shirt:'#E9B54A',long:false},
 ]},
 terrace:{name:'Terrace',description:'Ivory, sunflower and soft coral, with warm natural hair colours.',people:[
  {skin:'#5B392C',hair:'#211D19',shirt:'#D5C9AB',long:false,glasses:true},
  {skin:'#EBC5A7',hair:'#A4532D',shirt:'#F1CD55',long:true,bun:true},
  {skin:'#A66C48',hair:'#28231D',shirt:'#F2E8CF',long:false,beard:true},
  {skin:'#D5A075',hair:'#D4B477',shirt:'#ECA0A2',long:true},
  {skin:'#704932',hair:'#ABA69A',shirt:'#E8DCC1',long:false,beard:true},
  {skin:'#F0D1B6',hair:'#513326',shirt:'#E0B04C',long:true,bun:true,glasses:true},
 ]},
 evening:{name:'Evening',description:'Silver, gold and rose shirts that stand out at the late-night table.',people:[
  {skin:'#CB9471',hair:'#241F1C',shirt:'#D8D8D0',long:false,beard:true},
  {skin:'#593C30',hair:'#B7B1A5',shirt:'#D9D3C2',long:false,glasses:true},
  {skin:'#E7BD9C',hair:'#3C2B22',shirt:'#E9B862',long:true,bun:true},
  {skin:'#96613F',hair:'#211C19',shirt:'#F2E8CF',long:true,glasses:true},
  {skin:'#F0D2BB',hair:'#B47843',shirt:'#EBA0A6',long:false,beard:true},
  {skin:'#BB885E',hair:'#68584B',shirt:'#E7D06A',long:true},
 ]},
} satisfies Record<string,{name:string,description:string,people:BotLook[]}>;
export type BotSkin=keyof typeof BOT_SKINS;
