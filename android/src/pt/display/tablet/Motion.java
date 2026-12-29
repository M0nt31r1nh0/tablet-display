package pt.display.tablet;
/** Decides whether something moved, from a coarse brightness grid. No picture is ever kept. */
public final class Motion{
 static final int GX=32,GY=24,N=GX*GY;
 private final float[] base=new float[N];private final float[] cur=new float[N];private boolean primed;private int hits;private long quiet;
 float light;int peak;int changed; // cells that changed in the last frame, for the log
 /** Ignore changes for a while, e.g. when our own screen turns on or off and changes the light. */
 void pause(long until){quiet=until;}
 boolean feed(byte[] y,int w,int h,long now){
  int cw=w/GX,ch=h/GY,sx=Math.max(1,cw/4),sy=Math.max(1,ch/4);float mean=0,bm=0;
  for(int j=0;j<GY;j++)for(int i=0;i<GX;i++){int s=0,n=0;for(int b=j*ch;b<(j+1)*ch;b+=sy)for(int a=i*cw;a<(i+1)*cw;a+=sx){s+=y[b*w+a]&255;n++;}float v=(float)s/n;cur[j*GX+i]=v;mean+=v;bm+=base[j*GX+i];}
  mean/=N;bm/=N;light=mean;if(!primed||now<quiet){System.arraycopy(cur,0,base,0,N);primed=true;hits=0;changed=0;return false;}
  // Compare against the background after removing overall brightness shifts (clouds, auto exposure).
  float gain=(mean+4)/(bm+4);gain=Math.max(.5f,Math.min(2f,gain));int c=0;float limit=Math.max(9f,mean*.11f);
  for(int i=0;i<N;i++){float d=cur[i]-base[i]*gain;if(d>limit||d<-limit)c++;base[i]+=(cur[i]-base[i])*.12f;}
  changed=c;peak=Math.max(peak,c);hits=c>=N*3/100?hits+1:0;return hits>=2;}
}
