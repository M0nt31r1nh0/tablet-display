package pt.display.tablet;
import android.app.*;import android.content.*;import android.graphics.*;import android.hardware.Camera;import android.os.*;import android.util.Log;import java.util.List;
/** Watches the front camera for movement, also while the screen is off. Frames are compared in memory and dropped. */
public class Watch extends Service implements Camera.PreviewCallback{
 static final long IDLE=60000;static volatile long seen;static volatile boolean ok;static Runnable onSeen;
 private final Motion motion=new Motion();private Camera cam;private SurfaceTexture tx;private Handler h;private HandlerThread th;private PowerManager pm;private PowerManager.WakeLock cpu,scr;private int w,ht;private long last,logged;private boolean wasOn=true,dead;
 @Override public IBinder onBind(Intent i){return null;}
 @SuppressWarnings("deprecation")@Override public void onCreate(){seen=SystemClock.elapsedRealtime();pm=(PowerManager)getSystemService(POWER_SERVICE);cpu=pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,"display:watch");cpu.acquire();scr=pm.newWakeLock(PowerManager.SCREEN_BRIGHT_WAKE_LOCK|PowerManager.ACQUIRE_CAUSES_WAKEUP,"display:wake");
  startForeground(1,new Notification.Builder(this).setSmallIcon(android.R.drawable.ic_menu_view).setContentTitle("Display is watching for movement").setPriority(Notification.PRIORITY_MIN).setContentIntent(PendingIntent.getActivity(this,0,new Intent(this,Main.class),0)).build());
  th=new HandlerThread("cam");th.start();h=new Handler(th.getLooper());h.post(open);}
 @Override public int onStartCommand(Intent i,int f,int id){return START_STICKY;}
 private final Runnable open=new Runnable(){public void run(){if(dead)return;try{int id=-1;Camera.CameraInfo ci=new Camera.CameraInfo();for(int i=0;i<Camera.getNumberOfCameras();i++){Camera.getCameraInfo(i,ci);if(ci.facing==Camera.CameraInfo.CAMERA_FACING_FRONT)id=i;}if(id<0){Log.w("Display","no front camera");return;}
   cam=Camera.open(id);Camera.Parameters p=cam.getParameters();Camera.Size best=null;for(Camera.Size s:p.getSupportedPreviewSizes())if(s.width>=160&&s.height>=120&&(best==null||s.width*s.height<best.width*best.height))best=s;if(best!=null)p.setPreviewSize(best.width,best.height);p.setPreviewFormat(ImageFormat.NV21);
   List<int[]> r=p.getSupportedPreviewFpsRange();if(r!=null&&!r.isEmpty()){int[] lo=r.get(0);for(int[] q:r)if(q[1]<lo[1]||(q[1]==lo[1]&&q[0]<lo[0]))lo=q;p.setPreviewFpsRange(lo[0],lo[1]);}
   try{cam.setParameters(p);}catch(RuntimeException e){Log.w("Display","camera kept its defaults",e);}
   Camera.Size s=cam.getParameters().getPreviewSize();w=s.width;ht=s.height;tx=new SurfaceTexture(0);cam.setPreviewTexture(tx);int n=w*ht*3/2;for(int i=0;i<2;i++)cam.addCallbackBuffer(new byte[n]);cam.setPreviewCallbackWithBuffer(Watch.this);cam.setErrorCallback((e,c)->{Log.w("Display","camera error "+e);h.post(()->{close();h.postDelayed(open,10000);});});
   motion.pause(SystemClock.elapsedRealtime()+2500);cam.startPreview();ok=true;Log.i("Display","camera "+w+"x"+ht);}catch(Exception e){Log.w("Display","camera unavailable, retrying",e);close();h.postDelayed(open,30000);}}};
 private void close(){ok=false;if(cam!=null){try{cam.setPreviewCallbackWithBuffer(null);cam.stopPreview();}catch(Exception e){}cam.release();cam=null;}if(tx!=null){tx.release();tx=null;}}
 @Override public void onPreviewFrame(byte[] d,Camera c){long now=SystemClock.elapsedRealtime();if(d==null)return;
  if(now-last>=200){last=now;boolean on=pm.isScreenOn();if(on!=wasOn){wasOn=on;motion.pause(now+2500);}
   if(motion.feed(d,w,ht,now)){seen=now;if(!on){Log.i("Display","movement: screen on ("+motion.changed+" cells)");scr.acquire(4000);Runnable r=onSeen;if(r!=null)new Handler(Looper.getMainLooper()).post(r);}}
   if(now-logged>10000){logged=now;Log.i("Display","watching: most changed="+motion.peak+"/"+Motion.N+" light="+Math.round(motion.light)+"/255 screen="+on);motion.peak=0;}}
  c.addCallbackBuffer(d);}
 @Override public void onDestroy(){dead=true;h.post(()->{close();th.quit();});if(cpu.isHeld())cpu.release();}
}
