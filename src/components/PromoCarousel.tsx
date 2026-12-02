import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, StyleSheet, Text, View } from 'react-native';

const slides = [
  { id:'1', eyebrow:'THE SWAGLY EDIT', title:'Your beauty,\nyour way.', sub:'Discover everyday beauty essentials', button:'SHOP NOW', bg:'#F7E5EC', titleColor:'#69263D', accent:'#AE315C', icon:'sparkles-outline' as const },
  { id:'2', eyebrow:'LITTLE DAILY RITUALS', title:'Glow starts\nwith you.', sub:'Explore your skincare favourites', button:'EXPLORE BEAUTY', bg:'#F5EADA', titleColor:'#68443A', accent:'#975743', icon:'sunny-outline' as const },
  { id:'3', eyebrow:'BEAUTY, SIMPLIFIED', title:'Find your\nnew favourite.', sub:'Make room for something lovely', button:'BROWSE PRODUCTS', bg:'#E9E5F4', titleColor:'#4D376B', accent:'#7357A1', icon:'heart-outline' as const },
];
type Props = { onShop:()=>void; onBrowse:()=>void };
export default function PromoCarousel({onShop,onBrowse}:Props){
  const [width,setWidth]=useState(0);
  const [active,setActive]=useState(0);
  const listRef=useRef<FlatList<(typeof slides)[number]>>(null);
  const scrollEnd=(e:NativeSyntheticEvent<NativeScrollEvent>)=>{
    if(width) setActive(Math.min(slides.length-1, Math.max(0,Math.round(e.nativeEvent.contentOffset.x/width))));
  };
  return <View style={styles.container} onLayout={e=>setWidth(e.nativeEvent.layout.width)}>
    {!!width&&<FlatList
      ref={listRef} horizontal pagingEnabled bounces={false} showsHorizontalScrollIndicator={false}
      data={slides} keyExtractor={item=>item.id} onMomentumScrollEnd={scrollEnd}
      renderItem={({item,index})=><View style={[styles.slide,{width,backgroundColor:item.bg}]}>
        <View style={[styles.decor,{borderColor:item.accent}]} />
        <View style={[styles.decorTwo,{borderColor:item.accent}]} />
        <View style={[styles.iconBubble,{backgroundColor:item.accent}]}><Ionicons name={item.icon} size={29} color="#FFF" /></View>
        <Text style={[styles.eyebrow,{color:item.accent}]}>{item.eyebrow}</Text>
        <Text style={[styles.title,{color:item.titleColor}]}>{item.title}</Text>
        <Text style={[styles.sub,{color:item.titleColor}]}>{item.sub}</Text>
        <Pressable accessibilityRole="button" style={styles.cta} onPress={index===0?onShop:onBrowse}>
          <Text style={[styles.ctaText,{color:item.accent}]}>{item.button}</Text>
          <Ionicons name="arrow-forward" size={15} color={item.accent}/>
        </Pressable>
      </View>}/>
    }
    <View style={styles.pagination}>
      {slides.map((slide,index)=><Pressable key={slide.id} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Show promotion ${index+1}`} onPress={()=>{listRef.current?.scrollToIndex({index,animated:true});setActive(index);}} style={[styles.dot,active===index&&styles.activeDot]}/>)}
    </View>
  </View>;
}
const styles=StyleSheet.create({
  container:{marginHorizontal:16,marginTop:12},
  slide:{height:245,borderRadius:17,paddingLeft:24,paddingTop:24,overflow:'hidden'},
  eyebrow:{fontSize:10,fontWeight:'800',letterSpacing:2},
  title:{marginTop:9,fontWeight:'800',fontSize:31,lineHeight:35,letterSpacing:-.8},
  sub:{fontSize:12,marginTop:9,opacity:.78},
  cta:{backgroundColor:'#FFF',borderRadius:7,paddingHorizontal:15,paddingVertical:10,flexDirection:'row',alignItems:'center',gap:10,alignSelf:'flex-start',marginTop:18},
  ctaText:{fontSize:11,letterSpacing:.7,fontWeight:'800'},
  decor:{position:'absolute',width:160,height:160,borderRadius:80,borderWidth:23,opacity:.1,right:-44,bottom:-58},
  decorTwo:{position:'absolute',width:105,height:105,borderRadius:53,borderWidth:15,opacity:.08,right:26,top:-40},
  iconBubble:{position:'absolute',right:26,top:81,height:59,width:59,borderRadius:30,justifyContent:'center',alignItems:'center',opacity:.83},
  pagination:{flexDirection:'row',justifyContent:'center',gap:6,paddingTop:12},
  dot:{width:7,height:7,borderRadius:4,backgroundColor:'#E6D4DA'},
  activeDot:{width:19,backgroundColor:'#AE315C'}
});
