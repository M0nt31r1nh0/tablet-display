package pt.display.tablet;
import android.content.*;import android.graphics.*;import android.os.*;import android.util.Log;import android.view.*;import java.io.*;import java.util.*;
/** Draws the scene, the character frames, rain, weather text and city arrows. Coordinates are 1024x600. */
final class Stage extends View{
 static final int FX=111,FY=66,FW=290,FH=524;static final float FPS=14;
 static boolean badClock(){return System.currentTimeMillis()<1798500000000L;} // before this app existed: secure connections fail
 interface Pick{void city(int step);}Runnable fixDate;Pick pick;
 private final Map<String,Bitmap> ui=new HashMap<>();private final Map<String,int[]> met=new HashMap<>();private final Paint pic=new Paint(Paint.FILTER_BITMAP_FLAG),txt=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.SUBPIXEL_TEXT_FLAG),dark=new Paint(),drop=new Paint(),ar=new Paint(Paint.ANTI_ALIAS_FLAG);
 private Bitmap bg;private String bgKey="";private Bitmap show;private final ArrayDeque<Bitmap> free=new ArrayDeque<>();
 // Two buffers big enough for any frame, swapped for ever: every picture fits, so nothing is unpacked twice.
 {for(int i=0;i<2;i++)free.add(Bitmap.createBitmap(512,556,Bitmap.Config.ARGB_8888));}
 private final HandlerThread th=new HandlerThread("frames");private final Handler dec;private boolean run,busy;
 private volatile String fit;private int city;private Weather wx;private boolean offline;private String shown="";
 private long woke=SystemClock.uptimeMillis(),spin=-10000,dip=-10000;private float dx;private final float[] rain=new float[90*2];private float sc=1;private long lastDraw;private int frames,decMs,decN;private long stat;
 private final Path left=new Path(),right=new Path();
 Stage(Context c){super(c);th.start();dec=new Handler(th.getLooper());
  try(BufferedReader r=new BufferedReader(new InputStreamReader(c.getAssets().open("ui/meta.txt")))){for(String s;(s=r.readLine())!=null;){String[] p=s.split(" ");if(p.length==3){met.put(p[0],new int[]{Integer.parseInt(p[1]),Integer.parseInt(p[2])});try(InputStream in=c.getAssets().open("ui/"+p[0]+".png")){ui.put(p[0],BitmapFactory.decodeStream(in));}}}}catch(IOException e){Log.e("Display","letters",e);}
  txt.setTypeface(Typeface.create("sans-serif-condensed",Typeface.BOLD));txt.setShadowLayer(5,0,2,0xC0000000);drop.setColor(0x70D2DEE8);drop.setStrokeWidth(1.3f);pic.setDither(true);Random q=new Random(3);for(int i=0;i<rain.length;i+=2){rain[i]=q.nextFloat()*590;rain[i+1]=q.nextFloat()*600;}
  left.moveTo(62,274);left.lineTo(28,304);left.lineTo(62,334);left.close();right.moveTo(450,274);right.lineTo(484,304);right.lineTo(450,334);right.close();}
 Bitmap ui(String n){return ui.get(n);}
 void set(int c,Weather w,boolean off){boolean sw=c!=city;city=c;wx=w;offline=off;fit=w==null?"cool":Outfit.pick(w.feels,w.rain);
  boolean wet=w!=null&&w.code>=51;String m=w!=null&&!w.day?"night":wet?"rain":w!=null&&w.code>=3?"cloud":"clear",k=Weather.CITY[c]+"_"+m;
  if(!k.equals(bgKey)){BitmapFactory.Options o=new BitmapFactory.Options();o.inPreferredConfig=Bitmap.Config.RGB_565;o.inDither=true;try(InputStream in=getContext().getAssets().open("bg/"+k+".jpg")){bg=BitmapFactory.decodeStream(in,null,o);bgKey=k;}catch(IOException e){Log.e("Display",k,e);}}
  if(sw)spin=SystemClock.uptimeMillis();invalidate();}
 void turn(){dip=SystemClock.uptimeMillis();invalidate();}
 void wake(){woke=SystemClock.uptimeMillis();start();}
 void start(){run=true;stat=0;removeCallbacks(tick);post(tick);}void stop(){run=false;removeCallbacks(tick);}void end(){stop();th.quit();}
 private String pick(long now){if(fit==null)return null;double w=(now-woke)/1000.0-.1;if(w<0)w=0;int f=(int)(w*FPS);if(f<56)return"w"+two(f);double s=(now-spin)/1500.0;if(s<1)return"s"+two((int)(s*21.99));double a=(now-woke)/1000.0-4.1;return"i"+two((int)Math.round(20+20*Math.sin(a*.62)));}
 private static String two(int i){return i<10?"0"+i:""+i;}
 /** Always unpacks the frame that will be due when it is ready, rather than the one due now. */
 private final Runnable tick=new Runnable(){public void run(){if(!run||busy)return;long now=SystemClock.uptimeMillis();String f=fit+"/"+pick(now+lead);
   if((wx!=null&&wx.code>=51||now-woke<1700||now-dip<500)&&now-lastDraw>40)invalidate();
   if(fit==null||f.equals(shown)){postDelayed(this,18);return;}busy=true;final Bitmap re=free.poll();dec.post(()->load(f,re));}};
 private int lead=30,sx=FX,sy=FY;private String offKey="";private final Map<String,int[]> off=new HashMap<>();
 private void load(final String f,Bitmap re){long a=SystemClock.uptimeMillis();String k=f.substring(0,f.indexOf('/'));
  if(!k.equals(offKey)){off.clear();try(BufferedReader r=new BufferedReader(new InputStreamReader(getContext().getAssets().open("o/"+k+"/meta.txt")))){for(String s;(s=r.readLine())!=null;){String[] p=s.split(" ");off.put(p[0],new int[]{Integer.parseInt(p[1]),Integer.parseInt(p[2])});}offKey=k;}catch(IOException e){Log.e("Display","offsets "+k,e);}}
  Bitmap b=null;BitmapFactory.Options o=new BitmapFactory.Options();o.inMutable=true;o.inSampleSize=1;o.inBitmap=re;
  for(int t=0;t<2&&b==null;t++)try(InputStream in=getContext().getAssets().open("o/"+f+".webp")){b=BitmapFactory.decodeStream(in,null,o);if(b==null)o.inBitmap=null;}catch(IllegalArgumentException e){o.inBitmap=null;}catch(IOException e){Log.e("Display",f,e);break;}
  final Bitmap r=b;final int[] at=off.get(f.substring(f.indexOf('/')+1));final int ms=(int)(SystemClock.uptimeMillis()-a);
  post(()->{busy=false;if(r!=null){if(show!=null&&show!=r)free.add(show);show=r;if(at!=null){sx=at[0];sy=at[1];}shown=f;decMs+=ms;decN++;lead=Math.min(80,(lead*3+ms+12)/4);invalidate();}if(run){removeCallbacks(tick);postDelayed(tick,r==null?200:4);}});}
 @Override protected void onSizeChanged(int w,int h,int a,int b){sc=Math.min(w/1024f,h/600f);}
 private float word(Canvas c,String n,float x,float y){Bitmap b=ui.get(n);int[] m=met.get(n);if(b==null)return 0;c.drawBitmap(b,x-m[1],y-m[1],pic);return m[0];}
 float number(Canvas c,String s,float x,float y,boolean end){float w=0;for(char q:s.toCharArray())w+=met.get(key(q))[0];if(end)x-=w;for(char q:s.toCharArray())x+=word(c,key(q),x,y);return w;}
 private static String key(char q){return q==':'?"colon":q=='°'?"deg":q=='-'?"minus":"d"+q;}
 private void say(Canvas c,String s,float x,float y,float size,int col,boolean end){txt.setTextSize(size);txt.setColor(col);txt.setTextAlign(end?Paint.Align.RIGHT:Paint.Align.LEFT);c.drawText(s,x,y,txt);}
 private static float ramp(float x,float a,float b){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);}
 @Override protected void onDraw(Canvas c){long now=SystemClock.uptimeMillis();c.save();c.scale(sc,sc);float w=(now-woke)/1000f,L=ramp(w,.15f,1.3f);
  if(bg!=null)c.drawBitmap(bg,0,0,pic);else c.drawColor(0xFF12151A);if(L<1){dark.setColor(Color.argb((int)(230*(1-L)),0,0,0));c.drawRect(0,0,1024,600,dark);}
  boolean night=wx!=null&&!wx.day;pic.setColorFilter(night?NIGHT:null);if(show!=null)c.drawBitmap(show,sx,sy,pic);pic.setColorFilter(null);
  if(wx!=null&&wx.code>=51){float dt=Math.min(.1f,(now-lastDraw)/1000f);for(int i=0;i<rain.length;i+=2){rain[i+1]+=dt*760;if(rain[i+1]>600)rain[i+1]-=620;c.drawLine(rain[i],rain[i+1],rain[i]+3,rain[i+1]-22,drop);}}
  lastDraw=now;
  word(c,Weather.CITY[city],24,16);say(c,wx==null?(badClock()?"Tap here to fix the date":offline?"No weather connection":"Loading weather"):Outfit.sky(wx.code)+(offline?" (last update)":""),24,83,20,0xFFF4F4F0,false);
  if(wx!=null){number(c,Math.round(wx.t)+"°",498,12,true);say(c,Math.round(wx.hi)+"° high, "+Math.round(wx.lo)+"° low",488,103,19,0xFFF4F4F0,true);say(c,Outfit.name(Outfit.pick(wx.feels,wx.rain)),24,557,28,0xFFFFFFFF,false);say(c,"Feels like "+Math.round(wx.feels)+"° "+(wx.tomorrow?"tomorrow":"today")+", "+wx.rain+"% chance of rain",24,583,18,0xFFE9DCC6,false);}
  for(int i=0;i<3;i++){ar.setStyle(Paint.Style.FILL);ar.setColor(i==city?0xFFFFFFFF:0x66FFFFFF);c.drawCircle(450+i*17,574,4.5f,ar);}
  for(Path p:new Path[]{left,right}){ar.setStyle(Paint.Style.STROKE);ar.setStrokeJoin(Paint.Join.ROUND);ar.setColor(0x40FF8A00);ar.setStrokeWidth(12);c.drawPath(p,ar);ar.setStyle(Paint.Style.FILL);ar.setColor(0x66FF9A2E);c.drawPath(p,ar);ar.setStyle(Paint.Style.STROKE);ar.setColor(0xFFFFC25E);ar.setStrokeWidth(4);c.drawPath(p,ar);}
  float d=(now-dip)/1000f;if(d<.4f){dark.setColor(Color.argb((int)(255*Math.max(0,1-Math.abs(d-.19f)/.19f)),0,0,0));c.drawRect(0,0,1024,600,dark);}
  c.restore();frames++;if(stat==0){stat=now;frames=decMs=decN=0;}else if(now-stat>10000){Log.i("Display","drawn "+frames*1000/(now-stat)+" fps, new character frames "+decN*1000/(now-stat)+" fps, "+(decN==0?0:decMs/decN)+" ms each");stat=now;frames=decMs=decN=0;}}
 private static final ColorFilter NIGHT=new LightingColorFilter(0xFFD6CDD2,0);
 @Override public boolean onTouchEvent(MotionEvent e){float x=e.getX()/sc,y=e.getY()/sc;if(e.getAction()==MotionEvent.ACTION_DOWN){dx=x;return x<512;}if(e.getAction()==MotionEvent.ACTION_UP&&pick!=null){float d=x-dx;if(Math.abs(d)<15&&y<110&&x<300&&wx==null&&badClock())fixDate.run();else if(Math.abs(d)>50)pick.city(d<0?1:-1);else if(Math.abs(d)<15&&y>240&&y<370&&x<92)pick.city(-1);else if(Math.abs(d)<15&&y>240&&y<370&&x>420)pick.city(1);}return true;}
}
