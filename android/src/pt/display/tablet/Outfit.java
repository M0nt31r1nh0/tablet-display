package pt.display.tablet;
final class Outfit{
 static String pick(double feels,int rain){if(rain>=50)return feels>=12?"rainwarm":"raincold";return feels>=26?"hot":feels>=20?"warm":feels>=16?"mild":feels>=11?"cool":feels>=5?"cold":"freezing";}
 static String name(String k){switch(k){case"hot":return"Summer dress and shorts";case"warm":return"T-shirts and light trousers";case"mild":return"Light layers";case"cool":return"Warm jumpers";case"cold":return"Coats and a scarf";case"freezing":return"Coats, scarves and beanies";case"rainwarm":return"Raincoats and boots";default:return"Long coats, scarves, umbrella";}}
 static String sky(int c){return c==0?"Clear":c<=2?"Partly cloudy":c==3?"Cloudy":c<=48?"Fog":c<=57?"Drizzle":c<=67?"Rain":c<=77?"Snow":c<=82?"Showers":c<=86?"Snow showers":"Thunderstorm";}
}
