package pt.display.tablet;
import android.content.*;import java.io.*;import java.net.*;import java.util.*;import javax.net.ssl.*;
/** The tablet's own Gmail mailbox. Its details stay in the app's private storage and go only to Gmail, encrypted. */
final class Mail{
 static final String HOST="imap.gmail.com";
 private static SharedPreferences sp(Context c){return c.getSharedPreferences("mail",0);}
 static String user(Context c){return sp(c).getString("user","");}
 static String allowed(Context c){return sp(c).getString("allow","");}
 static boolean on(Context c){return!sp(c).getString("pass","").isEmpty();}
 static void save(Context c,String user,String pass,String allow){SharedPreferences.Editor e=sp(c).edit().putString("allow",allow);if(!user.equals(user(c)))e.remove("pass");e.putString("user",user);if(!pass.isEmpty())e.putString("pass",pass);e.commit();}
 static void forget(Context c){sp(c).edit().clear().commit();}
 static List<String> addresses(String s){List<String> l=new ArrayList<>();for(String x:s.toLowerCase(Locale.US).split("[\\s,;]+"))if(x.matches("[^@]+@[^@]+\\.[^@]+"))l.add(x);return l;}
 /** Unlike a web request, a plain socket does not compare the server's name with its certificate, so that is done here. */
 private static SSLSocket open(Context c)throws Exception{Socket t=new Socket();try{t.connect(new InetSocketAddress(HOST,993),15000);t.setSoTimeout(20000);SSLSocket s=(SSLSocket)Weather.tls(c).createSocket(t,HOST,993,true);s.startHandshake();if(!HttpsURLConnection.getDefaultHostnameVerifier().verify(HOST,s.getSession()))throw new SSLException("wrong server name");return s;}catch(Exception e){t.close();throw e;}}
 static Imap check(Context c,long validity,long last)throws Exception{try(SSLSocket s=open(c)){Imap i=new Imap(s.getInputStream(),s.getOutputStream());i.check(user(c),sp(c).getString("pass",""),validity,last);i.bye();return i;}}
 /** Test builds: proves the secure connection without signing in. */
 static String probe(Context c)throws Exception{long a=System.currentTimeMillis();try(SSLSocket s=open(c)){Imap i=new Imap(s.getInputStream(),s.getOutputStream());i.hello();i.bye();return HOST+" ok, "+s.getSession().getProtocol()+", "+(System.currentTimeMillis()-a)+" ms";}}
}
