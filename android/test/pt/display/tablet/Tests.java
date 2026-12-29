package pt.display.tablet;
import java.text.*;import java.util.*;
public class Tests{static int bad=0,n=0;static void eq(Object a,Object b,String w){n++;if(!String.valueOf(a).equals(String.valueOf(b))){bad++;System.out.println("FAIL "+w+": got "+a+", want "+b);}}
 static final int W=320,H=240;static byte[] frame(Random r,int base,double gain,int px,int py,int size){byte[] d=new byte[W*H*3/2];for(int y=0;y<H;y++)for(int x=0;x<W;x++){double v=base+40*Math.sin(x/37.0)+30*Math.cos(y/29.0);if(px>=0&&x>=px&&x<px+size&&y>=py&&y<py+size*2)v=base+55;v=v*gain+r.nextGaussian()*5;d[y*W+x]=(byte)(int)Math.max(0,Math.min(255,v));}return d;}
 public static void main(String[] a)throws Exception{SimpleDateFormat f=new SimpleDateFormat("yyyy-MM-dd HH:mm");long now=f.parse("2026-12-29 12:00").getTime(); // a Tuesday
  String[][] c={{"Comprar pão amanhã às 9h","Comprar pão","2026-12-30 09:00","true"},{"call mum at 6pm","Call mum","2026-12-29 18:00","true"},{"dentist tomorrow 15:00","Dentist","2026-12-30 15:00","true"},{"Pagar renda sexta-feira","Pagar renda","2027-01-01 00:00","false"},{"reunião às 14h30 hoje","Reunião","2026-12-29 14:30","true"},{"buy 2 milk","Buy 2 milk","-","false"},{"Buy 3 eggs on friday","Buy 3 eggs","2027-01-01 00:00","false"},{"ligar ao João depois de amanhã","Ligar ao João","2026-12-31 00:00","false"},{"wake up 7:15","Wake up","2026-12-30 07:15","true"},{"gym tuesday 19:00","Gym","2027-01-05 19:00","true"},{"lunch at 12am","Lunch","2026-12-30 00:00","true"},{"TERÇA dentista","Dentista","2027-01-05 00:00","false"},{"amanhã","Amanhã","2026-12-30 00:00","false"},{"call at 25:00","Call at 25:00","-","false"}};
  for(String[] q:c){Parse p=Parse.of(q[0],now);eq(p.text,q[1],q[0]);eq(p.due==0?"-":f.format(new Date(p.due)),q[2],q[0]);eq(p.timed,q[3],q[0]);}
  Object[][] o={{30,0,"hot"},{22,0,"warm"},{17,10,"mild"},{12,0,"cool"},{7,49,"cold"},{4,0,"freezing"},{15,50,"rainwarm"},{8,90,"raincold"}};for(Object[] q:o)eq(Outfit.pick((Integer)q[0],(Integer)q[1]),q[2],"outfit "+q[0]);
  for(int light:new int[]{110,45,14}){Random r=new Random(5);Motion m=new Motion();long t=0;int hit=0;
   for(int i=0;i<300;i++)if(m.feed(frame(r,light,1,-1,0,0),W,H,t+=200))hit++;eq(hit,0,"still room, light "+light);
   for(int i=0;i<100;i++)if(m.feed(frame(r,light,1+.35*i/100,-1,0,0),W,H,t+=200))hit++;eq(hit,0,"slow brightening, light "+light);
   for(int i=0;i<20;i++)if(m.feed(frame(r,light,1.35*.7,-1,0,0),W,H,t+=200))hit++;eq(hit,0,"sudden overall dimming, light "+light);
   int first=-1;for(int i=0;i<12;i++)if(m.feed(frame(r,light,1.35*.7,i*22,40,70),W,H,t+=200)&&first<0)first=i;eq(first>=0&&first<=3,true,"person walks past, light "+light+" first="+first);
   m.pause(t+2500);hit=0;for(int i=0;i<10;i++)if(m.feed(frame(r,light,1,i*22,40,70),W,H,t+=200))hit++;eq(hit,0,"ignored while our screen changes, light "+light);}
  Random r=new Random(9);Motion m=new Motion();int hit=0;long t=0;for(int i=0;i<200;i++)if(m.feed(frame(r,2,1,-1,0,0),W,H,t+=200))hit++;eq(hit,0,"dark room");
  System.out.println(n-bad+" of "+n+" checks passed");System.exit(bad==0?0:1);}}
