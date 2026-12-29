package pt.display.tablet;
import java.io.*;import java.text.SimpleDateFormat;import java.util.*;import java.util.regex.*;
/** Reads new mail headers over an already secure connection. Opens the mailbox read-only: it never changes, marks or deletes anything. */
final class Imap{
 static final class Msg{long uid,at;String from,subject;boolean genuine;}
 /** The mail service refused the address or password: retrying will not help. */
 static final class Denied extends IOException{Denied(String s){super(s);}}
 static final int MAX=20;
 private final InputStream in;private final OutputStream out;private int tag;private String literal="";
 long validity,last;final List<Msg> found=new ArrayList<>();
 Imap(InputStream i,OutputStream o){in=new BufferedInputStream(i);out=o;}
 private String line()throws IOException{ByteArrayOutputStream b=new ByteArrayOutputStream();for(int c;(c=in.read())!='\n';){if(c<0)throw new EOFException("mail server hung up");if(b.size()>65536)throw new IOException("line too long");if(c!='\r')b.write(c);}return b.toString("ISO-8859-1");}
 /** One whole reply; any {n} block of raw text is taken out into 'literal'. */
 private String reply()throws IOException{literal="";StringBuilder s=new StringBuilder();for(;;){String l=line();s.append(l);Matcher m=Pattern.compile("\\{(\\d{1,7})\\}$").matcher(l);if(!m.find())return s.toString();int n=Integer.parseInt(m.group(1));if(n>262144)throw new IOException("headers too long");byte[] b=new byte[n];new DataInputStream(in).readFully(b);literal+=new String(b,"ISO-8859-1");}}
 private interface Each{void got(String s)throws IOException;}
 private void ask(String cmd,Each e)throws IOException{String t="a"+(++tag);out.write((t+" "+cmd+"\r\n").getBytes("ISO-8859-1"));out.flush();for(int n=0;;n++){if(n>5000)throw new IOException("too many replies");String r=reply();if(r.startsWith("* ")){if(r.startsWith("* BYE")&&!cmd.equals("LOGOUT"))throw new IOException("mail server closed the connection");if(e!=null)e.got(r);continue;}
  if(!r.startsWith(t+" "))continue;if(r.startsWith(t+" OK"))return;String why=r.substring(t.length()+1);if(cmd.startsWith("LOGIN")&&(why.contains("AUTHENTICATIONFAILED")||why.contains("ALERT")||why.toLowerCase(Locale.US).contains("password")))throw new Denied("sign-in refused");throw new IOException("mail server said "+why.substring(0,Math.min(80,why.length())));}}
 private static String quote(String s)throws Denied{for(char c:s.toCharArray())if(c<32||c>126)throw new Denied("unusual character in address or password");return "\""+s.replace("\\","\\\\").replace("\"","\\\"")+"\"";}
 void hello()throws IOException{String g=reply();if(!g.startsWith("* OK"))throw new IOException("unexpected greeting");}
 void bye(){try{ask("LOGOUT",null);}catch(IOException e){/* we are leaving anyway */}}
 /** Mail that arrived after 'after'. On the first run, or if the mailbox was renumbered, only notes where to start. */
 void check(String user,String pass,long wasValidity,long after)throws IOException{hello();ask("LOGIN "+quote(user)+" "+quote(pass),null);final long[] v={0,0};
  ask("EXAMINE INBOX",r->{Matcher m=Pattern.compile("\\[(UIDVALIDITY|UIDNEXT) (\\d+)\\]").matcher(r);if(m.find())v[m.group(1).equals("UIDNEXT")?1:0]=Long.parseLong(m.group(2));});
  if(v[0]==0||v[1]==0)throw new IOException("mailbox gave no numbering");validity=v[0];if(wasValidity!=v[0]){last=v[1]-1;return;}last=after;if(v[1]<=after+1)return;
  final TreeSet<Long> ids=new TreeSet<>();ask("UID SEARCH UID "+(after+1)+":*",r->{if(r.startsWith("* SEARCH"))for(String x:r.substring(8).trim().split(" +"))if(x.matches("\\d{1,10}")&&Long.parseLong(x)>after)ids.add(Long.parseLong(x));});
  int n=0;for(final long id:ids){if(n++==MAX)break;ask("UID FETCH "+id+" (UID INTERNALDATE BODY.PEEK[HEADER.FIELDS (FROM SUBJECT AUTHENTICATION-RESULTS)])",r->{if(!r.matches("\\* \\d+ FETCH .*")||literal.isEmpty())return;Matcher m=Pattern.compile("INTERNALDATE \"([^\"]+)\"").matcher(r);Msg q=read(literal);q.uid=id;q.at=System.currentTimeMillis();if(m.find())try{q.at=new SimpleDateFormat("d-MMM-yyyy HH:mm:ss Z",Locale.US).parse(m.group(1).trim()).getTime();}catch(java.text.ParseException e){/* keep now */}found.add(q);});last=id;}}
 // ---- reading headers
 static Msg read(String raw){Msg m=new Msg();m.subject="";List<String> from=new ArrayList<>();String auth=null;for(String h:raw.replaceAll("\r?\n[ \t]+"," ").split("\r?\n")){int c=h.indexOf(':');if(c<0)continue;String k=h.substring(0,c).trim().toLowerCase(Locale.US),v=h.substring(c+1).trim();if(k.equals("from"))from.add(v);else if(k.equals("subject"))m.subject=clean(words(v));else if(k.equals("authentication-results")&&auth==null)auth=v;}
  m.from=from.size()==1?address(from.get(0)):"";m.genuine=genuine(auth,m.from);return m;}
 private static String clean(String s){s=s.replaceAll("[\\p{Cntrl}\\s]+"," ").trim();if(s.length()<=200)return s;int e=Character.isHighSurrogate(s.charAt(199))?199:200;return s.substring(0,e);}
 /** The one real address in a From line, or "" if there is any doubt. */
 static String address(String v){v=v.replaceAll("\"(?:\\\\.|[^\"\\\\])*\"","").trim();Matcher m=Pattern.compile("<([^<>]*)>").matcher(v);String a=v;if(m.find()){a=m.group(1);if(m.find())return"";if(v.substring(v.lastIndexOf('>')+1).contains(","))return"";}a=a.trim().toLowerCase(Locale.US);return a.matches("[^\\s<>,;:()\"@]+@[a-z0-9.-]+")?a:"";}
 /** Gmail checks every sender and puts its verdict first. Without a pass for this very domain, the address may be faked. */
 static boolean genuine(String r,String from){if(r==null||from.isEmpty())return false;String d=from.substring(from.indexOf('@')+1);r=r.replaceAll("\"(?:\\\\.|[^\"\\\\])*\"","");for(String p="";!p.equals(r);){p=r;r=r.replaceAll("\\([^()]*\\)"," ");}String[] c=r.toLowerCase(Locale.US).split(";");if(!c[0].trim().equals("mx.google.com"))return false;
  for(int i=1;i<c.length;i++){String x=c[i].trim();if(x.matches("dmarc=pass\\s.*")&&(x+" ").contains(" header.from="+d+" "))return true;if(x.matches("dkim=pass\\s.*")&&(x+" ").contains(" header.i=@"+d+" "))return true;}return false;}
 /** Decodes =?UTF-8?Q?...?= so that accents survive. */
 static String words(String v){try{Matcher m=Pattern.compile("=\\?([^?*]+)(?:\\*[^?]*)?\\?([bBqQ])\\?([^?]*)\\?=").matcher(v);StringBuilder o=new StringBuilder();ByteArrayOutputStream b=new ByteArrayOutputStream();String cs=null;int at=0;
   while(m.find()){String gap=v.substring(at,m.start());if(cs!=null&&(!gap.trim().isEmpty()||!cs.equalsIgnoreCase(m.group(1)))){o.append(text(b,cs));b.reset();cs=null;if(gap.trim().isEmpty())gap="";}else if(cs!=null)gap="";o.append(new String(gap.getBytes("ISO-8859-1"),"UTF-8"));cs=m.group(1);b.write(m.group(2).equalsIgnoreCase("b")?b64(m.group(3)):quoted(m.group(3)));at=m.end();}
   if(cs!=null)o.append(text(b,cs));return o.append(new String(v.substring(at).getBytes("ISO-8859-1"),"UTF-8")).toString();}catch(IOException e){return v;}}
 private static String text(ByteArrayOutputStream b,String cs)throws IOException{try{return new String(b.toByteArray(),java.nio.charset.Charset.forName(cs));}catch(IllegalArgumentException e){return b.toString("UTF-8");}}
 private static byte[] quoted(String s){ByteArrayOutputStream b=new ByteArrayOutputStream();for(int i=0;i<s.length();i++){char c=s.charAt(i);if(c=='='&&i+2<s.length()&&s.substring(i+1,i+3).matches("[0-9A-Fa-f]{2}")){b.write(Integer.parseInt(s.substring(i+1,i+3),16));i+=2;}else b.write(c=='_'?' ':c);}return b.toByteArray();}
 private static byte[] b64(String s){ByteArrayOutputStream b=new ByteArrayOutputStream();int v=0,n=0;for(char c:s.toCharArray()){int d="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".indexOf(c);if(d<0)continue;v=v<<6|d;n+=6;if(n>=8){n-=8;b.write(v>>n&255);}}return b.toByteArray();}
}
