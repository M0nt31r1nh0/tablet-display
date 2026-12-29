# Tablet display

Turns an old Samsung Galaxy Tab 3 7.0 (SM-T210, Android 4.4.2) into an always-on home display: the weather, two characters dressed for it, and a list of reminders called missions. The look is an early-2000s console game.

![The display running on the tablet](docs/tablet.jpg)

It is a normal app on the original Samsung system. Nothing on the tablet is replaced or erased.

## What it does

### Weather
- Shows Espinho, Aveiro and Porto. Swipe the left half or tap the arrows to change city.
- Shows the current temperature and conditions, the day's high and low, how it will feel, and the chance of rain.
- Gets its forecast from [Open-Meteo](https://open-meteo.com), which needs no account or key. It updates every 30 minutes while the display is on.
- Keeps the last forecast for up to 6 hours if the Wi-Fi drops, and marks it "last update".
- If the tablet's clock is wrong, secure connections fail, so it shows "Tap here to fix the date".

### Outfits
- Two characters wear one of 8 outfits each, chosen from the average "feels like" temperature and the highest chance of rain between now (or 08:00, if earlier) and 21:00. From 20:00 it uses tomorrow's forecast.

| Outfit | Feels like | Rain chance |
|---|---|---|
| Summer dress and shorts | 26° or more | under 50% |
| T-shirts and light trousers | 20° to 25° | under 50% |
| Light layers | 16° to 19° | under 50% |
| Warm jumpers | 11° to 15° | under 50% |
| Coats and a scarf | 5° to 10° | under 50% |
| Coats, scarves and beanies | under 5° | under 50% |
| Raincoats and boots | 12° or more | 50% or more |
| Long coats, scarves, umbrella | under 12° | 50% or more |

- The characters are drawn in 3D on a computer and saved as pictures, so the tablet only plays them back.
- Each city has its own background, with clear, cloudy, rainy and night versions.

### Missions
- Tap **+** to add one. Tap the box to complete it, which stamps it "Completed". Completed missions can be deleted with **×**.
- Understands days and times in English and Portuguese: "Comprar pão amanhã às 9h" becomes "Comprar pão", tomorrow at 09:00. It knows today, tomorrow, the day after tomorrow, weekdays and times. It does not understand dates such as "15 January" yet.
- Overdue missions turn red.
- Missions are stored on the tablet and work without internet.

### Missions by email
- Send an email to the tablet's own Gmail address with the mission as the **subject**. The body is ignored.
- It checks about once a minute while the display is on, and again when it wakes. "Tomorrow" counts from when the email was sent.
- Only approved addresses can add missions, and only if Gmail confirms that the sender is genuine.
- The mailbox is opened read-only. The app never sends, changes or deletes mail.

![The email settings](docs/email-setup.jpg)

To set it up:
1. Create a Gmail account used only by the tablet, and turn on 2-Step Verification.
2. Create an app password at <https://myaccount.google.com/apppasswords>.
3. On the tablet, tap the envelope and enter the address, the app password and the approved senders, separated by spaces.
4. Wait for "Working", then send the first mission. Earlier emails are skipped.

These details are typed on the tablet and are not part of this repository.

### Waking up when someone is there
- The front camera looks for movement. After a minute without any, the display goes dark, and the tablet then turns its screen off after its own timeout.
- Movement turns the screen back on: the lights come up, and the characters turn around and wave.
- It needs some light in the room. **Waking by camera has not been confirmed on the real tablet yet.** Turning the screen off has.

### Starting by itself
- Opens when the tablet turns on, and can be set as the home screen.

## Privacy and security
- Camera images are compared in memory and never saved or sent.
- Weather and email use modern encryption, with the server's identity checked. Android 4.4.2 is too old for this by itself, so the app includes [Conscrypt](https://github.com/google/conscrypt) and two newer root certificates.
- The normal build accepts no connections from other devices.
- The app password is kept in the app's private storage, but is not separately encrypted. Use an account made only for this.
- Android 4.4.2 no longer gets security updates. Don't use the tablet for anything sensitive.
- An old battery that is always charging can swell. A smart plug that charges it for a few hours a day is safer.

## Try the design on a computer

```bash
python3 -m http.server 8123 --bind 127.0.0.1
```

Open <http://localhost:8123>. The buttons below the display try each kind of weather. In this preview, the phone message and the camera are simulated.

## Build the app

You need macOS or Linux, Java 17, and the Android command-line tools with `platforms;android-19` and `build-tools;34.0.0`. By default the scripts look in `~/Library/Android/jdk17` and `~/Library/Android/sdk`. Set `JAVA_HOME` and `ANDROID_HOME` if yours are elsewhere.

```bash
./android/build.sh
```

This creates `android/display.apk`. The first build also creates `android/signing.jks`. **Keep a private copy of that file and never publish it.** Without the same file, an update can't be installed over the existing app, and uninstalling erases the missions.

Run the checks:

```bash
./android/test.sh
```

## Install it on the tablet
1. In **Settings > Security**, turn on **Unknown sources**.
2. Copy `display.apk` to the tablet, open it and tap **Install**. Turn **Unknown sources** off again afterwards.
3. Set the screen lock to **None** and turn on **Automatic date and time**.

For each update, raise `versionCode` in `android/AndroidManifest.xml`.

### Testing over Wi-Fi
A test build lets a computer on the same Wi-Fi take screenshots of the app, tap in it and read its logs. The link is **not encrypted**: use it only on a home network, and put the normal build back when you finish.

```bash
TOKEN=$(openssl rand -hex 16); IP=192.168.1.10   # this computer's address
./android/build.sh "http://$IP:8125/t/$TOKEN"
node tools/wifi.mjs "$IP" "$TOKEN"
```

Open `http://<IP>:8125` on the tablet to install it. Then, in another terminal:

```bash
curl -d "shot" http://127.0.0.1:8126/ > screen.jpg
```

Other commands: `info`, `log`, `tap x y`, `swipe x1 y1 x2 y2`, `type text`, `away`, `mail` (tests the Gmail connection without signing in) and `update`.

## Change the characters or clothes
- `people.js`: their heights and how they move.
- `character.js`: faces, hair and body shapes.
- `outfits.js`: what each wears in each kind of weather. If you rename an outfit, change it in `Outfit.java` too.
- `backdrops.js`: the cities.

The preview shows changes after a reload. To redraw the pictures the tablet uses, keep the preview server running, start `node tools/save.mjs` in another terminal, open <http://localhost:8123/tools/bake.html> and run `go()` in the browser console. Then build the app again.

## What's where

| Path | What it is |
|---|---|
| `index.html`, `app.js` | The preview |
| `character.js`, `people.js`, `outfits.js`, `backdrops.js` | The 3D characters, clothes and scenes |
| `tools/` | The frame maker and the Wi-Fi test link |
| `android/src/` | The app |
| `android/assets/` | The finished pictures and root certificates |
| `android/libs/` | Conscrypt 2.5.3 |
| `android/test/` | The checks |

## Third-party parts
- [Conscrypt](https://github.com/google/conscrypt) 2.5.3, Apache License 2.0, included in `android/libs`.
- [three.js](https://threejs.org), MIT, and the fonts Russo One and Barlow Condensed, SIL Open Font License, loaded from the web by the preview.
- Forecasts by [Open-Meteo](https://open-meteo.com), free for non-commercial use.
