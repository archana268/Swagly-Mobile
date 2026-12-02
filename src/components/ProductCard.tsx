import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
type Props={name:string;image:string;price:string;discountedPrice:number;discountPercent:number;onPress:()=>void;onAdd?:()=>void};
const PINK='#AE315C';
const currency=(value:number)=>`₹${Number.isFinite(value)?value.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}):'0'}`;
export default function ProductCard({name,image,price,discountedPrice,discountPercent,onPress,onAdd}:Props){
  const [liked,setLiked]=useState(false);
  const actualPrice=Number(price);
  const salePrice=Number(discountedPrice);
  const showStrike=Number.isFinite(actualPrice)&&Number.isFinite(salePrice)&&actualPrice>salePrice;
  const badge=Number.isFinite(discountPercent)&&discountPercent>0?Math.round(discountPercent):showStrike?Math.round((1-salePrice/actualPrice)*100):0;
  return <Pressable style={styles.card} onPress={onPress} accessibilityRole="button" accessibilityLabel={`View ${name}`}>
    <View style={styles.imageFrame}>
      {!!image?<Image source={{uri:image}} style={styles.image} resizeMode="contain"/>:<Ionicons name="image-outline" size={42} color="#DBC6CE"/>}
      {badge>0&&<View style={styles.badge}><Text style={styles.badgeText}>{badge}% OFF</Text></View>}
      <Pressable accessibilityRole="button" accessibilityLabel={liked?`Remove ${name} from saved items`:`Save ${name}`} onPress={e=>{e.stopPropagation();setLiked(v=>!v);}} style={styles.heart}><Ionicons name={liked?'heart':'heart-outline'} size={18} color={PINK}/></Pressable>
    </View>
    <View style={styles.info}><Text numberOfLines={2} style={styles.name}>{name}</Text>
      <View style={styles.prices}><Text style={styles.price}>{currency(salePrice)}</Text>{showStrike&&<Text style={styles.old}>{currency(actualPrice)}</Text>}</View>
      {onAdd&&<Pressable accessibilityRole="button" accessibilityLabel={`Add ${name} to cart`} style={styles.add} onPress={e=>{e.stopPropagation();onAdd();}}><Ionicons name="bag-add-outline" size={16} color="#FFF"/><Text style={styles.addText}>ADD TO CART</Text></Pressable>}
    </View>
  </Pressable>;
}
const styles=StyleSheet.create({
  card:{width:'48%',borderWidth:1,borderColor:'#F1E7EB',borderRadius:12,backgroundColor:'#FFF',overflow:'hidden',marginBottom:9},
  imageFrame:{height:177,backgroundColor:'#FAF8F7',justifyContent:'center',alignItems:'center'},
  image:{height:'87%',width:'87%'},
  badge:{position:'absolute',left:8,top:9,backgroundColor:PINK,borderRadius:4,paddingHorizontal:7,paddingVertical:5},
  badgeText:{color:'#FFF',fontSize:10,fontWeight:'800'},
  heart:{position:'absolute',right:7,top:7,width:30,height:30,borderRadius:15,backgroundColor:'#FFF',alignItems:'center',justifyContent:'center'},
  info:{paddingHorizontal:10,paddingTop:12,paddingBottom:11},
  name:{fontSize:13,color:'#292428',lineHeight:19,minHeight:38,fontWeight:'600'},
  prices:{flexDirection:'row',alignItems:'center',gap:7,marginTop:8,flexWrap:'wrap'},
  price:{fontWeight:'800',color:'#292428',fontSize:15},
  old:{textDecorationLine:'line-through',color:'#A29A9D',fontSize:12},
  add:{marginTop:12,height:35,backgroundColor:PINK,borderRadius:5,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7},
  addText:{color:'#FFF',fontSize:11,fontWeight:'800',letterSpacing:.5},
});
