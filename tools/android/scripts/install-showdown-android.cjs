const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),java=path.join(root,'android/app/src/main/java/com/kdmhunt/hunt');
if(!fs.existsSync(java))throw Error('Run capacitor add android first');
fs.copyFileSync(path.join(root,'tools/android/native/ShowdownHostPlugin.java'),path.join(java,'ShowdownHostPlugin.java'));
const file=path.join(java,'MainActivity.java');let text=fs.readFileSync(file,'utf8');
if(!text.includes('registerPlugin(ShowdownHostPlugin.class)')){
 text=text.replace(/public class MainActivity extends BridgeActivity\s*\{/,`public class MainActivity extends BridgeActivity {
    @Override public void onCreate(android.os.Bundle savedInstanceState) {
        registerPlugin(ShowdownHostPlugin.class);
        super.onCreate(savedInstanceState);
    }
 `);fs.writeFileSync(file,text);
}
console.log('Installed native ShowdownHost plugin');

// Capacitor resolves the system camera activity before opening a capture input.
// Declare that intent under package visibility so Android 11+ can find it.
const manifestPath=path.join(root,'android/app/src/main/AndroidManifest.xml');
const manifest=fs.readFileSync(manifestPath,'utf8');
const queriesPattern=/<queries\b[^>]*>[\s\S]*?<\/queries>/;
const queries=manifest.match(queriesPattern)?.[0];
const imageCaptureAction='android.media.action.IMAGE_CAPTURE';
if(!queries?.includes(imageCaptureAction)){
 const newline=manifest.includes('\r\n')?'\r\n':'\n';
 const intent=[
  '        <intent>',
  `            <action android:name="${imageCaptureAction}" />`,
  '        </intent>',
 ].join(newline);
 const updated=queries
  ?manifest.replace(queries,queries.slice(0,-'</queries>'.length).trimEnd()+newline+intent+newline+'    </queries>')
  :manifest.replace(/^([\t ]*)<application\b/m,`    <queries>${newline}${intent}${newline}    </queries>${newline}${newline}$1<application`);
 if(updated===manifest)throw Error('Unable to configure Android camera intent');
 fs.writeFileSync(manifestPath,updated);
}
