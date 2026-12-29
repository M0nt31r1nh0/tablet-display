package pt.display.tablet;
import android.content.*;import android.util.Log;import java.io.*;import java.net.URL;import java.security.*;import java.security.cert.*;import javax.net.ssl.*;import org.conscrypt.Conscrypt;import org.json.*;
/** Forecast from open-meteo.com. Android 4.4's own encryption is refused there, so Conscrypt does the connection. */
final class Weather{
 static final String[] CITY={"Espinho","Aveiro","Porto"};
 static final String URL="https://api.open-meteo.com/v1/forecast?latitude=41.0076,40.6443,41.1496&longitude=-8.641,-8.6455,-8.611&current=temperature_2m,weather_code,is_day&hourly=apparent_temperature,precipitation_probability&daily=temperature_2m_max,temperature_2m_min&timezone=Europe%2FLisbon&forecast_days=2";
 static final long STALE=6*3600000L;
 double t,hi,lo,feels;int rain,code;boolean day,tomorrow;
 private static SSLSocketFactory tls;
 /** The normal certificate checks, with two newer trusted authorities added that a 2013 tablet doesn't know. */
 static synchronized SSLSocketFactory tls(Context c)throws Exception{if(tls!=null)return tls;KeyStore k=KeyStore.getInstance(KeyStore.getDefaultType());k.load(null,null);
  KeyStore sys=KeyStore.getInstance("AndroidCAStore");sys.load(null,null);for(java.util.Enumeration<String> e=sys.aliases();e.hasMoreElements();){String a=e.nextElement();if(a.startsWith("system:"))k.setCertificateEntry(a,sys.getCertificate(a));}
  try(InputStream in=c.getAssets().open("roots.pem")){int n=0;for(java.security.cert.Certificate x:CertificateFactory.getInstance("X.509").generateCertificates(in))k.setCertificateEntry("added-"+n++,x);}
  Provider p=Conscrypt.newProvider();TrustManagerFactory f=TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());f.init(k);SSLContext s=SSLContext.getInstance("TLS",p);s.init(null,f.getTrustManagers(),null);return tls=s.getSocketFactory();}
 static String get(Context c,String url)throws Exception{HttpsURLConnection h=(HttpsURLConnection)new URL(url).openConnection();try{h.setSSLSocketFactory(tls(c));h.setConnectTimeout(15000);h.setReadTimeout(20000);int r=h.getResponseCode();if(r!=200)throw new IOException("HTTP "+r);
  ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] b=new byte[8192];try(InputStream in=h.getInputStream()){for(int n;(n=in.read(b))>0;){o.write(b,0,n);if(o.size()>2000000)throw new IOException("too large");}}return o.toString("UTF-8");}finally{h.disconnect();}}
 static boolean refresh(Context c){try{long a=System.currentTimeMillis();String s=get(c,URL);if(new JSONArray(s).length()!=3)throw new IOException("unexpected reply");c.getSharedPreferences("d",0).edit().putString("wx",s).putLong("wxAt",System.currentTimeMillis()).apply();Log.i("Display","weather ok in "+(System.currentTimeMillis()-a)+" ms");return true;}catch(Exception e){Log.w("Display","weather failed: "+e,e);return false;}}
 static Weather read(Context c,int i){SharedPreferences p=c.getSharedPreferences("d",0);if(System.currentTimeMillis()-p.getLong("wxAt",0)>STALE)return null;try{return parse(p.getString("wx",""),i,java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY));}catch(Exception e){return null;}}
 static Weather parse(String s,int i,int hour)throws JSONException{JSONObject d=new JSONArray(s).getJSONObject(i),n=d.getJSONObject("current"),h=d.getJSONObject("hourly"),y=d.getJSONObject("daily");Weather w=new Weather();
  w.t=n.getDouble("temperature_2m");w.code=n.getInt("weather_code");w.day=n.getInt("is_day")==1;w.tomorrow=hour>=20;int a=w.tomorrow?32:Math.max(8,hour),b=w.tomorrow?44:21,k=w.tomorrow?1:0;
  JSONArray f=h.getJSONArray("apparent_temperature"),r=h.getJSONArray("precipitation_probability");double sum=0;for(int q=a;q<b;q++){sum+=f.getDouble(q);w.rain=Math.max(w.rain,r.optInt(q,0));}w.feels=sum/(b-a);w.hi=y.getJSONArray("temperature_2m_max").getDouble(k);w.lo=y.getJSONArray("temperature_2m_min").getDouble(k);return w;}
}
