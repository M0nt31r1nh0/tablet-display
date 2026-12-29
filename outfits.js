// What each of them wears, by weather. Clothes marked * come from the photos.
const JEANS={color:'#23272e',fabric:'denim',wide:.006},SNK='#e6e0d4';
const PUFFER={kind:'puffer',color:'#363e47',puff:.03,collar:1,lining:'#d2a02f'}; // * his dark puffer with the yellow lining
const COAT={kind:'coat',color:'#2a2226',inner:'#3a2c30',puff:.034,long:.74,collar:1}; // * her loose black coat
const WIDE={color:'#1f1d22',wide:.032}; // * wide black trousers
export const OUT={
 hot:{name:'Summer dress and shorts',
  him:{top:{kind:'tee',color:'#e3d6bd',sleeve:'short'},bottom:{color:'#54697a',short:1},shoe:SNK},
  her:{top:{kind:'halter',color:'#efe6da',fabric:'swirl',sleeve:'none'},bottom:{color:'#efe6da',fabric:'swirl',skirt:.5},shoe:'#7a4a2e',sole:'#5d3a26',sandal:1}}, // * swirl dress
 warm:{name:'T-shirts and light trousers',
  him:{top:{kind:'tee',color:'#27344c',sleeve:'short'},bottom:{color:'#b09a74'},shoe:SNK},
  her:{top:{kind:'tee',color:'#f0e8da',sleeve:'short'},bottom:{color:'#a8603f',wide:.03},shoe:SNK}},
 mild:{name:'Light layers',
  him:{top:{kind:'shirt',color:'#a2553c',fabric:'plaid',puff:.004,trim:'#8a4431'},bottom:{color:'#3c5672',fabric:'denim'},shoe:SNK},
  her:{top:{kind:'jacket',color:'#b9783a',fabric:'knit',inner:'#f0e8da',puff:.012},bottom:{color:'#4a6684',fabric:'denim',wide:.024},shoe:SNK}},
 cool:{name:'Warm jumpers',
  him:{top:{kind:'crew',color:'#1d2438',fabric:'knit',puff:.01},bottom:JEANS,shoe:SNK}, // * navy jumper
  her:{top:{kind:'crew',color:'#7c2f3c',fabric:'knit',puff:.018},bottom:WIDE,shoe:'#1b181a',sole:'#141214',heel:1}},
 cold:{name:'Coats and a scarf',
  him:{top:PUFFER,bottom:JEANS,shoe:SNK},
  her:{top:COAT,bottom:WIDE,shoe:'#1b181a',sole:'#141214',heel:1,scarf:'#43282c',big:1,bag:1}},
 freezing:{name:'Coats, scarves and beanies',
  him:{top:PUFFER,bottom:JEANS,shoe:'#5a4030',sole:'#26221f',hat:'beanie',hatColor:'#c8962c',scarf:'#59636d',gloves:'#23272e'},
  her:{top:{...COAT,long:.6},bottom:WIDE,shoe:'#1b181a',sole:'#141214',heel:1,hat:'beanie',hatColor:'#a23c34',scarf:'#a23c34',big:1,gloves:'#3a2c30'}},
 rainwarm:{name:'Raincoats and boots',
  him:{top:{kind:'rain',color:'#2f4d63',puff:.018,long:.74,hood:1},bottom:JEANS,shoe:'#2b2f33',sole:'#17191b',boots:1,umbrella:1},
  her:{top:{kind:'rain',color:'#d0a02c',puff:.02,long:.68,hood:1},bottom:{color:'#33475f',fabric:'denim'},shoe:'#2f4a3c',sole:'#1d211e',boots:1}},
 raincold:{name:'Long coats, scarves, umbrella',
  him:{top:{kind:'coat',color:'#4a4d54',inner:'#1d2438',puff:.022,long:.58,collar:1},bottom:JEANS,shoe:'#4a3022',sole:'#1c1917',boots:1,scarf:'#c8962c',umbrella:1},
  her:{top:{...COAT,long:.56},bottom:{color:'#1f1d22'},shoe:'#2a1c18',sole:'#141214',boots:1,scarf:'#7c2f3c',big:1,bag:1}}};
