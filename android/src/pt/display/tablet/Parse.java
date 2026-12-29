package pt.display.tablet;
import java.util.*;import java.util.regex.*;
/** Reads a day and time out of a reminder, in English or Portuguese. */
public final class Parse{
 String text;long due;boolean timed;
 private String t;private Matcher eat(String re){Matcher m=Pattern.compile(re,Pattern.CASE_INSENSITIVE|Pattern.UNICODE_CASE).matcher(t);if(!m.find())return null;t=t.substring(0,m.start())+" "+t.substring(m.end());return m;}
 static Calendar midnight(long now){Calendar c=Calendar.getInstance();c.setTimeInMillis(now);c.set(Calendar.HOUR_OF_DAY,0);c.set(Calendar.MINUTE,0);c.set(Calendar.SECOND,0);c.set(Calendar.MILLISECOND,0);return c;}
 static Parse of(String s,long now){Parse p=new Parse();p.t=" "+s.trim()+" ";int day=-1;
  if(p.eat("\\s(?:depois de amanh[ãa]|day after tomorrow)(?=\\s)")!=null)day=2;else if(p.eat("\\s(?:tomorrow|amanh[ãa])(?=\\s)")!=null)day=1;else if(p.eat("\\s(?:today|hoje)(?=\\s)")!=null)day=0;
  else{String[] d={"sunday|domingo","monday|segunda(?:-feira)?","tuesday|ter[çc]a(?:-feira)?","wednesday|quarta(?:-feira)?","thursday|quinta(?:-feira)?","friday|sexta(?:-feira)?","saturday|s[áa]bado"};int dow=midnight(now).get(Calendar.DAY_OF_WEEK)-1;
   for(int i=0;i<7&&day<0;i++)if(p.eat("\\s(?:on |na |no )?(?:"+d[i]+")(?=\\s)")!=null){day=(i-dow+7)%7;if(day==0)day=7;}}
  int h=-1,m=0;Matcher x=p.eat("\\s(?:at |[àa]s )?(1[0-2]|[1-9])(?::([0-5]\\d))?\\s?([ap])m(?=\\s)");
  if(x!=null){h=Integer.parseInt(x.group(1))%12+(x.group(3).equalsIgnoreCase("p")?12:0);m=x.group(2)==null?0:Integer.parseInt(x.group(2));}
  else{x=p.eat("\\s(?:at |[àa]s )?([01]?\\d|2[0-3])[:h]([0-5]\\d)?(?=\\s)");if(x==null)x=p.eat("\\s(?:at|[àa]s) ([01]?\\d|2[0-3])()(?=\\s)");if(x!=null){h=Integer.parseInt(x.group(1));String q=x.group(2);m=q==null||q.isEmpty()?0:Integer.parseInt(q);}}
  p.timed=h>=0;if(day>=0||p.timed){Calendar c=midnight(now);c.add(Calendar.DATE,Math.max(0,day));if(p.timed){c.set(Calendar.HOUR_OF_DAY,h);c.set(Calendar.MINUTE,m);if(day<0&&c.getTimeInMillis()<now)c.add(Calendar.DATE,1);}p.due=c.getTimeInMillis();}
  String r=p.t.replaceAll("\\s+"," ").trim();if(r.isEmpty())r=s.trim();p.text=r.isEmpty()?r:r.substring(0,1).toUpperCase()+r.substring(1);return p;}
}
