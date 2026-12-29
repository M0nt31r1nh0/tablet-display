package pt.display.tablet;
import android.graphics.*;import android.graphics.drawable.GradientDrawable;import android.text.InputType;import android.util.TypedValue;import android.view.*;import android.view.inputmethod.EditorInfo;import android.widget.*;import java.util.*;
/** Email settings. Kept in the top half of the screen so the keyboard never covers a field. */
final class Setup extends FrameLayout{
 private final Main m;private final Typeface face;private final EditText user,pass,allow;private final TextView note;
 Setup(Main a,Typeface f){super(a);m=a;face=f;setBackgroundColor(0xFF10161D);setClickable(true);
  text("Missions by email",26,0xFFFBF8F0,22,16,380);TextView x=text("×",36,0xFFFFB54D,430,8,56);x.setGravity(Gravity.CENTER);x.setContentDescription("Close");x.setOnClickListener(v->m.setup(false));
  user=field("Tablet's Gmail address",60,InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS);pass=field(Mail.on(m)?"App password (saved)":"App password (16 letters)",114,InputType.TYPE_TEXT_VARIATION_PASSWORD);allow=field("Who can add missions: their addresses",168,InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS);pass.setTypeface(face);
  user.setText(Mail.user(m));allow.setText(Mail.allowed(m));
  TextView ok=text("Save",21,0xFF1A1003,22,224,120);ok.setGravity(Gravity.CENTER);ok.getLayoutParams().height=px(48);ok.setBackground(box(0xFFF0932B,0));ok.setOnClickListener(v->save());
  if(Mail.on(m)){TextView no=text("Turn off email",19,0xFFFFB54D,160,224,180);no.setGravity(Gravity.CENTER);no.getLayoutParams().height=px(48);no.setBackground(box(0,0xFF7E8A94));no.setOnClickListener(v->{Mail.forget(m);m.mailChanged(true);m.setup(false);});}
  note=text("",19,0xFFD5DBE0,22,284,456);note();}
 private int px(float v){return Math.round(v*m.k);}
 private GradientDrawable box(int fill,int line){GradientDrawable g=new GradientDrawable();g.setColor(fill);if(line!=0)g.setStroke(px(2),line);g.setCornerRadius(px(4));return g;}
 private LayoutParams at(int x,int y,int w,int h){LayoutParams l=new LayoutParams(px(w),h<0?h:px(h));l.leftMargin=px(x);l.topMargin=px(y);return l;}
 private TextView text(String s,float size,int col,int x,int y,int w){TextView t=new TextView(m);t.setTypeface(face);t.setText(s);t.setTextColor(col);t.setTextSize(TypedValue.COMPLEX_UNIT_PX,size*m.k);addView(t,at(x,y,w,-2));return t;}
 private EditText field(String hint,int y,int kind){EditText e=new EditText(m);e.setInputType(InputType.TYPE_CLASS_TEXT|kind);e.setTypeface(face);e.setSingleLine();e.setHint(hint);e.setTextColor(0xFFFFFFFF);e.setHintTextColor(0xFF9AA4AC);e.setTextSize(TypedValue.COMPLEX_UNIT_PX,21*m.k);e.setBackground(box(0xD905080C,0xFF7E8A94));e.setPadding(px(12),0,px(12),0);e.setSaveEnabled(false);e.setImeOptions(EditorInfo.IME_ACTION_NEXT|EditorInfo.IME_FLAG_NO_EXTRACT_UI|EditorInfo.IME_FLAG_NO_FULLSCREEN);addView(e,at(22,y,456,48));return e;}
 boolean filled(){return user.length()+pass.length()+allow.length()>0;}
 void note(){note.setText(m.mailNote.isEmpty()?(Mail.on(m)?"Checking...":"Use a Gmail address made only for this tablet, with an app password. Separate several senders with a space."):m.mailNote);}
 private void save(){String u=user.getText().toString().trim().toLowerCase(Locale.US),p=pass.getText().toString().replaceAll("\\s",""),a=allow.getText().toString().trim();List<String> l=Mail.addresses(a);boolean same=u.equals(Mail.user(m));
  String why=!u.matches("[^@\\s]+@(gmail|googlemail)\\.com")?"The tablet's address must be a Gmail address.":p.isEmpty()&&!(same&&Mail.on(m))?"Type the app password too.":!p.isEmpty()&&!p.matches("[A-Za-z]{16}")?"An app password is 16 letters. Don't use the normal Gmail password.":l.isEmpty()||l.size()!=a.split("[\\s,;]+").length?"Check the addresses of who can add missions.":null;
  if(why!=null){note.setText(why);return;}Mail.save(m,u,p,a);pass.setText("");pass.setHint("App password (saved)");m.mailChanged(!same);note();}
}
