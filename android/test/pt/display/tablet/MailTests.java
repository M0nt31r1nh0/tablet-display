package pt.display.tablet;
import java.io.*;import java.net.*;import java.util.*;import java.util.regex.*;
/** Runs the mail reader against a small pretend IMAP server on this computer. */
public class MailTests{static int bad=0,n=0;static void eq(Object a,Object b,String w){n++;if(!String.valueOf(a).equals(String.valueOf(b))){bad++;System.out.println("FAIL "+w+": got "+a+", want "+b);}}
 static final String OK="Authentication-Results: mx.google.com;\r\n dkim=pass header.i=@example.com header.s=x;\r\n spf=pass (google.com: domain of ana@example.com designates 1.2.3.4) smtp.mailfrom=ana@example.com;\r\n dmarc=pass (p=NONE sp=NONE dis=NONE) header.from=example.com\r\n";
 static List<String> cmds=Collections.synchronizedList(new ArrayList<>());
 static Imap run(TreeMap<Long,String> box,long validity,long was,long last,String login,int cut)throws Exception{cmds.clear();try(ServerSocket ss=new ServerSocket(0,1,InetAddress.getLoopbackAddress())){Thread t=new Thread(()->{try(Socket s=ss.accept()){OutputStream o=s.getOutputStream();BufferedReader r=new BufferedReader(new InputStreamReader(s.getInputStream(),"ISO-8859-1"));o.write("* OK ready\r\n".getBytes());int sent=0;
   for(String l;(l=r.readLine())!=null;){cmds.add(l);String g=l.substring(0,l.indexOf(' ')),c=l.substring(g.length()+1);String a="";
    if(c.startsWith("LOGIN")){if(login!=null){o.write((g+" "+login+"\r\n").getBytes());continue;}a="* CAPABILITY IMAP4rev1\r\n";}
    else if(c.startsWith("EXAMINE"))a="* FLAGS (\\Seen)\r\n* OK [UIDVALIDITY "+validity+"] ok\r\n* "+box.size()+" EXISTS\r\n* OK [UIDNEXT "+(box.isEmpty()?1:box.lastKey()+1)+"] next\r\n";
    else if(c.startsWith("UID SEARCH")){long f=Long.parseLong(c.replaceAll(".* (\\d+):\\*","$1"));a="* SEARCH";for(long u:box.keySet())if(u>=f||u==box.lastKey())a+=" "+u;a+="\r\n";}
    else if(c.startsWith("UID FETCH")){if(sent++==cut)return;long u=Long.parseLong(c.split(" ")[2]);byte[] b=(box.get(u)+"\r\n").getBytes("UTF-8");o.write(("* 1 FETCH (UID "+u+" INTERNALDATE \" 5-Dec-2026 22:30:00 +0000\" BODY[HEADER.FIELDS (FROM SUBJECT AUTHENTICATION-RESULTS)] {"+b.length+"}\r\n").getBytes());o.write(b);a=")\r\n";}
    o.write((a+g+" OK done\r\n").getBytes());if(c.equals("LOGOUT"))return;}}catch(IOException e){}});t.start();
  try(Socket s=new Socket(ss.getInetAddress(),ss.getLocalPort())){s.setSoTimeout(4000);Imap i=new Imap(s.getInputStream(),s.getOutputStream());i.check("tab@gmail.com","a\"b\\c",was,last);i.bye();t.join(3000);return i;}}}
 static String mail(String from,String subject,String auth){return auth+"From: "+from+"\r\nSubject: "+subject+"\r\n";}
 public static void main(String[] a)throws Exception{TreeMap<Long,String> b=new TreeMap<>();b.put(3L,mail("Ana <ana@example.com>","old",OK));b.put(7L,mail("Ana <Ana@Example.com>","=?UTF-8?Q?Comprar_p=C3=A3o_amanh=C3=A3_=C3=A0s_9h?=",OK));
  Imap i=run(b,9,0,0,null,-1);eq(i.found.size(),0,"first run reads nothing old");eq(i.last,7,"first run starting point");eq(cmds.get(0),"a1 LOGIN \"tab@gmail.com\" \"a\\\"b\\\\c\"","password quoting");
  i=run(b,9,9,3,null,-1);eq(i.found.size(),1,"one new");Imap.Msg m=i.found.get(0);eq(m.subject,"Comprar pão amanhã às 9h","accents");eq(m.from,"ana@example.com","sender");eq(m.genuine,true,"verified");eq(i.last,7,"moves on");
  Parse p=Parse.of(m.subject,m.at);eq(p.text,"Comprar pão","text");Calendar c=Calendar.getInstance();c.setTimeInMillis(p.due);eq(c.get(Calendar.DAY_OF_MONTH)+" "+c.get(Calendar.HOUR_OF_DAY),"6 9","tomorrow counts from when it was sent");
  for(String x:cmds)eq(x.matches(".*(STORE|EXPUNGE|DELETE|APPEND|SELECT|MOVE|COPY).*"),false,"read-only: "+x.replaceAll("LOGIN.*","LOGIN"));
  i=run(b,9,9,7,null,-1);eq(i.found.size(),0,"nothing twice");eq(i.last,7,"stays");
  i=run(b,10,9,3,null,-1);eq(i.found.size(),0,"renumbered mailbox restarts");eq(i.last,7,"renumbered start");
  try{run(b,9,9,3,"NO [AUTHENTICATIONFAILED] Invalid credentials (Failure)",-1);eq(1,0,"refused");}catch(Imap.Denied e){eq(1,1,"");}
  try{run(b,9,9,3,"NO [UNAVAILABLE] Temporary failure",-1);eq(1,0,"temporary");}catch(IOException e){eq(e instanceof Imap.Denied,false,"temporary failure is retried");}
  try{run(b,9,9,3,null,0);eq(1,0,"cut");}catch(Exception e){eq(e instanceof IOException,true,"cut connection adds nothing");}
  for(long u=10;u<45;u++)b.put(u,mail("ana@example.com","m"+u,OK));i=run(b,9,9,7,null,-1);eq(i.found.size(),20,"limit per check");eq(i.last,29,"continues later");i=run(b,9,9,i.last,null,-1);eq(i.found.size(),15,"rest");eq(i.last,44,"end");
  // who sent it
  String d="example.com",g="mx.google.com; ";Object[][] v={{g+"dmarc=pass (p=NONE) header.from=example.com",true},{g+"dkim=pass header.i=@example.com header.s=a",true},{g+"dmarc=fail (p=NONE) header.from=example.com",false},{g+"dkim=pass header.i=@evil.com; dmarc=pass header.from=evil.com",false},{g+"dkim=pass header.i=@example.com.evil.com",false},{"evil.com; dmarc=pass header.from=example.com",false},{g+"spf=pass (x; dmarc=pass header.from=example.com ) smtp.mailfrom=e@evil.com",false},{g+"spf=pass smtp.mailfrom=\"x; dmarc=pass header.from=example.com \"@evil.com",false},{g+"spf=pass (a (b; dmarc=pass header.from=example.com ) c) smtp.mailfrom=z@evil.com",false},{null,false},{"",false}};
  for(Object[] q:v)eq(Imap.genuine((String)q[0],"ana@"+d),q[1],"verdict "+q[0]);
  m=Imap.read("Authentication-Results: mx.google.com; dmarc=fail header.from=example.com\r\nAuthentication-Results: mx.google.com; dmarc=pass header.from=example.com\r\nFrom: ana@example.com\r\nSubject: x\r\n");eq(m.genuine,false,"only Gmail's own first verdict counts");
  eq(Imap.read("From: ana@example.com\r\nFrom: b@evil.com\r\n").from,"","two From lines");
  String[][] f={{"ana@example.com","ana@example.com"},{"\"ana@example.com\" <b@evil.com>","b@evil.com"},{"ana@example.com <b@evil.com>","b@evil.com"},{"<ana@example.com> <b@evil.com>",""},{"ana@example.com, b@evil.com",""},{"\"Silva, Ana\" <ana@example.com>","ana@example.com"},{"",""}};for(String[] q:f)eq(Imap.address(q[0]),q[1],"address "+q[0]);
  String[][] w={{"plain","plain"},{"=?utf-8?B?UMOjbw==?=","Pão"},{"=?UTF-8?B?UMM=?= =?UTF-8?B?o28=?=","Pão"},{"=?ISO-8859-1?Q?P=E3o?= quente","Pão quente"},{"a =?UTF-8?Q?=C3=A9?= b","a é b"},{"=?nonsense?Q?abc?=","abc"},{new String("Pão".getBytes("UTF-8"),"ISO-8859-1"),"Pão"},{"=?broken","=?broken"},{"=?UTF-8?Q?=F0=9F=8D=9E?=","\uD83C\uDF5E"}};for(String[] q:w)eq(Imap.words(q[0]),q[1],"words "+q[0]);
  char[] z=new char[5000];Arrays.fill(z,'z');eq(Imap.read("Subject: "+new String(z)+"\r\n").subject.length(),200,"long subject cut");eq(Imap.read("Subject: a\u0007\r\n\tb\r\n").subject,"a b","folded, no control characters");eq(Imap.read("From: a@b.pt\r\n").subject,"","no subject");
  try{new Imap(new ByteArrayInputStream("* OK\r\n".getBytes()),new ByteArrayOutputStream()).check("a@gmail.com","x\r\na2 DELETE INBOX",1,1);eq(1,0,"injection");}catch(Imap.Denied e){eq(1,1,"");}
  System.out.println(n-bad+" of "+n+" mail checks passed");System.exit(bad==0?0:1);}}
