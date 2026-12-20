

After seeing a video of a Glados sat nav, I want...no I Needed that in my life!!

a poorly made demo [on youtube](https://youtube.com/shorts/9cyn8Ngx7mQ) 
very quick and dirty instructions 


1. install the required apps

SherpaTTS from F-Droid https://f-droid.org/packages/org.woheller69.ttsengine/ 

and install OsmAnd  https://f-droid.org/packages/net.osmand.plus/


2. set Glados in SherpaTTS

 in SherpaTTS downlaod en_US-glados, apply system settings and using cog menu set SherpaTTS as the android default TTS


3. Copy the exisitnig data

Navigate to Android/data/net.osmand.plus/files/voice/ (using a PC over USB or a file manager with access to Android/data).
Copy the en-tts folder and rename the copy to something like en-glados-tts.
Open the en_tts.js file inside your new folder in any text editor.

4. write the dictionary prompts


The replacement javascript for the repo rename from en-glados_tts.js

mile files were stored in "mtp:/Pixel 9a/Internal shared storage/Android/data/net.osmand.plus/files/voice/en-glados-tts/"
placing the js file folder above.

5. Change OsmAnd voice prompts

in the driving menu change the voice prompt language to en-glados-tts
.




if the en-glados_tts isnt' showing up, kill the app and restart it


sources:

[OsmAnd Docs1](https://osmand.net/docs/technical/contributions/voice-prompts/1u)

[OsmAnd Docs2](https://osmand.net/docs/technical/osmand-file-formats/osmand-voice-package/#)
