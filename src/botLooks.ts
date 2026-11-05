export type BotLook={skin:string,hair:string,shirt:string,long:boolean,bun?:boolean,glasses?:boolean,beard?:boolean};
export const BOT_SKINS={
 club:{name:'Club regulars',description:'The familiar faces of River Club.',people:[
  {skin:'#C58E65',hair:'#30251F',shirt:'#D4C5A5',long:false},
  {skin:'#754A37',hair:'#201D1B',shirt:'#B87A45',long:false},
  {skin:'#E3B99B',hair:'#6B3F29',shirt:'#8B9C91',long:true},
  {skin:'#B47C53',hair:'#B79961',shirt:'#E0D7BE',long:false},
  {skin:'#97644B',hair:'#35281F',shirt:'#A66B56',long:true},
  {skin:'#EFD0B4',hair:'#97958B',shirt:'#687F72',long:false},
 ]},
 terrace:{name:'Terrace',description:'Linen, terracotta and olive, with warm natural hair colours.',people:[
  {skin:'#5B392C',hair:'#211D19',shirt:'#D5C9AB',long:false,glasses:true},
  {skin:'#EBC5A7',hair:'#A4532D',shirt:'#8B9B6B',long:true,bun:true},
  {skin:'#A66C48',hair:'#28231D',shirt:'#CA8D68',long:false,beard:true},
  {skin:'#D5A075',hair:'#D4B477',shirt:'#DED5C1',long:true},
  {skin:'#704932',hair:'#ABA69A',shirt:'#9C654B',long:false,beard:true},
  {skin:'#F0D1B6',hair:'#513326',shirt:'#657D65',long:true,bun:true,glasses:true},
 ]},
 evening:{name:'Evening',description:'Charcoal, forest and burgundy for a quieter late-night table.',people:[
  {skin:'#CB9471',hair:'#241F1C',shirt:'#354A3C',long:false,beard:true},
  {skin:'#593C30',hair:'#B7B1A5',shirt:'#783E3A',long:false,glasses:true},
  {skin:'#E7BD9C',hair:'#3C2B22',shirt:'#3F4740',long:true,bun:true},
  {skin:'#96613F',hair:'#211C19',shirt:'#B59B6B',long:true,glasses:true},
  {skin:'#F0D2BB',hair:'#B47843',shirt:'#5B695B',long:false,beard:true},
  {skin:'#BB885E',hair:'#68584B',shirt:'#773E35',long:true},
 ]},
} satisfies Record<string,{name:string,description:string,people:BotLook[]}>;
export type BotSkin=keyof typeof BOT_SKINS;
