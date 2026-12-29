package pt.display.tablet;
import android.content.*;
public class Boot extends BroadcastReceiver{@Override public void onReceive(Context c,Intent i){if(Intent.ACTION_BOOT_COMPLETED.equals(i.getAction()))c.startActivity(new Intent(c,Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));}}
