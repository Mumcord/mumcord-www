// The open-source Rust libraries that came out of Mumcord: hwcodec (video encoding),
// mumble-client-protocol (the Mumble protocol), bgmatte (camera background effects) and ingame-overlay (overlay inside Linux games). Each gets a documentation page that follows its
// README; the API reference itself stays on docs.rs. The other languages translate the words in
// their locale file; code blocks, names and versions come from English. Texts may contain `code` in backticks.
import type { PageId } from "../i18n";
import { bundles } from "../i18n/locales";

export type LibId = "hwcodec" | "protocol" | "bgmatte" | "overlay";
export const LIB_IDS: LibId[] = ["hwcodec", "protocol", "bgmatte", "overlay"];
export const LIB_PAGE: Record<LibId, PageId> = { hwcodec: "hwcodec", protocol: "protocol", bgmatte: "bgmatte", overlay: "overlay" };

export interface LibMeta {
  crate: string;
  repo: string;
  license: string;
  msrv: string;
}

export const LIB_META: Record<LibId, LibMeta> = {
  hwcodec: { crate: "hwcodec", repo: "Mumcord/hwcodec", license: "MIT OR Apache-2.0", msrv: "1.90" },
  protocol: { crate: "mumble-client-protocol", repo: "Mumcord/mumble-client-protocol", license: "MIT OR Apache-2.0", msrv: "1.90" },
  bgmatte: { crate: "bgmatte", repo: "Mumcord/bgmatte", license: "MIT OR Apache-2.0", msrv: "1.92" },
  overlay: { crate: "ingame-overlay", repo: "Mumcord/ingame-overlay", license: "MIT OR Apache-2.0", msrv: "1.88" },
};

export const libLinks = (id: LibId) => {
  const { crate, repo } = LIB_META[id];
  return {
    repo: `https://github.com/${repo}`,
    crates: `https://crates.io/crates/${crate}`,
    docs: `https://docs.rs/${crate}`,
    issues: `https://github.com/${repo}/issues`,
    changelog: `https://github.com/${repo}/blob/main/CHANGELOG.md`,
  };
};

/** Code is the same in every language. */
export const LIB_CODE = {
  hwcodecInstall: { file: "Cargo.toml", code: `[dependencies]\nhwcodec = "0.1"` },
  hwcodecSubset: {
    file: "Cargo.toml",
    code: `[dependencies]\n# Decode AV1 and VP9, encode VP9: no GPU SDKs, no SVT-AV1\nhwcodec = { version = "0.1", default-features = false, features = ["libvpx", "dav1d"] }`,
  },
  hwcodecDetect: {
    file: "examples/detect.rs",
    code: `use hwcodec::{Codec, detect_encoders};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    for report in detect_encoders(Codec::Av1) {
        println!("{}: {}", report.encoder, report.status);
    }
    Ok(())
}`,
  },
  hwcodecBest: {
    file: "src/main.rs",
    code: `use hwcodec::{Codec, EncoderConfig, open_best_encoder};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let config = EncoderConfig::new(1920, 1080, 60, 6000);
    // \`None\` is the default order: hardware first, software last.
    let (kind, _encoder) = open_best_encoder(Codec::Av1, &config, None)?;
    println!("using {kind:?}");
    Ok(())
}`,
  },
  hwcodecRun: { file: "Terminal", code: `cargo run --example detect\ncargo run --release --example encode_decode` },
  protocolInstall: {
    file: "Cargo.toml",
    code: `[dependencies]\nmumble-client-protocol = "0.5"\ntokio = { version = "1", features = ["full"] }`,
  },
  protocolConnect: {
    file: "src/main.rs",
    code: `use std::sync::Arc;
use std::time::Duration;

use mumble_client_protocol::{ConnectConfig, Event, connect};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut connection = connect(ConnectConfig {
        host: "localhost".into(),
        port: 64738,
        username: "bot".into(),
        password: None,
        tokens: Vec::new(),
        identity: None,
        // Local test server only: a real client pins the certificate or asks the user.
        verify_cert: Arc::new(|_cert| true),
        login_timeout: Duration::from_secs(10),
    })
    .await?;

    while let Some(event) = connection.events.recv().await {
        match event {
            Event::TextMessage(text) => println!("{}", text.message),
            Event::Disconnected(reason) => {
                println!("disconnected: {reason:?}");
                break;
            }
            _ => {}
        }
    }
    Ok(())
}`,
  },
  protocolBot: { file: "Terminal", code: `cargo run --example text_bot -- localhost 64738 text-bot` },
  protocolTests: { file: "Terminal", code: `MUMBLE_LIVE=1 cargo test --tests -- --ignored --test-threads=1` },
  bgmatteInstall: { file: "Cargo.toml", code: `[dependencies]\nbgmatte = "0.4"` },
  bgmatteBlur: {
    file: "src/main.rs",
    code: `use std::time::Duration;
use bgmatte::{Background, Config, Effects, Frame};

fn main() -> Result<(), bgmatte::Error> {
    // Optional: without this, ORT_DYLIB_PATH or the system's library search path is used.
    bgmatte::init_runtime("/opt/onnxruntime/lib/libonnxruntime.so.1.23.2")?;

    let mut effects = Effects::new(Config::new(30, Background::Blur { strength: 60 }));
    let (width, height) = (1280, 720);
    let mut rgba = vec![0u8; width * height * 4];
    // For each camera frame, in order:
    effects.process(Frame::rgba(&mut rgba, width as u32, height as u32), Duration::from_millis(33))?;
    println!("{:?}", effects.stats());
    Ok(())
}`,
  },
  bgmatteImage: {
    file: "src/background.rs",
    code: `use std::sync::Arc;
use bgmatte::{Background, BackgroundImage, Effects};

fn use_beach(effects: &mut Effects) -> Result<(), bgmatte::Error> {
    let beach = BackgroundImage::open("beach.jpg")?;
    effects.set_background(Background::Image(Arc::new(beach)));
    Ok(())
}`,
  },
  bgmatteRun: {
    file: "Terminal",
    code: `cargo run --release --example replace_background -- photo.jpg out.png blur=80\ncargo run --release --example bench`,
  },
  overlayInstall: { file: "Cargo.toml", code: `[dependencies]\ningame-overlay = "0.1"` },
  overlayApp: {
    file: "src/overlay.rs",
    code: `pub const OVERLAY: ingame_overlay::App = ingame_overlay::App {
    id: "myapp-overlay",                 // endpoint @myapp-overlay-<uid>, log prefix
    socket_env: "MYAPP_OVERLAY_SOCKET",  // replaces the endpoint name (tests)
    debug_env: "MYAPP_OVERLAY_DEBUG",    // 1 = diagnostics on the game's stderr
    disable_env: "MYAPP_OVERLAY_DISABLE" // 1 = no overlay in this game
};`,
  },
  overlayServer: {
    file: "src/main.rs",
    code: `use std::sync::Arc;
use ingame_overlay::{Hello, server};

struct Show;

impl server::Provider for Show {
    type Game = String;
    fn connected(&self, hello: &Hello) -> Option<String> {
        Some(hello.exe.clone()) // None = this game gets no overlay
    }
    fn content(&self, game: &mut String) -> Vec<u8> {
        format!("hello {game}").into_bytes() // empty = draw nothing
    }
}

let _server = server::start(OVERLAY, Arc::new(Show))?;`,
  },
  overlayLayer: {
    file: "layer/src/lib.rs",
    code: `use ingame_overlay::layer::LayerConfig;
use ingame_overlay::{Corner, Frame, Image};

static CONFIG: LayerConfig = LayerConfig { app: OVERLAY, render };
ingame_overlay::export_layer!(CONFIG);

fn render(content: &[u8], display_scale: f32) -> Option<Frame> {
    let image: Image = draw_somehow(content, display_scale)?; // premultiplied RGBA
    Some(Frame { image, corner: Corner::TopRight, margin: 16 })
}`,
  },
  overlayDemo: {
    file: "Terminal",
    code: `cargo build --features layer --example demo_layer\ncargo run --example demo_app\nLD_PRELOAD=$PWD/target/debug/examples/libdemo_layer.so glxgears   # in another terminal`,
  },
  overlayManifest: {
    file: "myapp_overlay.json",
    code: `{
  "file_format_version": "1.2.0",
  "layer": {
    "name": "VK_LAYER_MYAPP_overlay",
    "type": "GLOBAL",
    "library_path": "/usr/lib/myapp/libmyapp_overlay_layer.so",
    "api_version": "1.3.0",
    "implementation_version": "1",
    "description": "MyApp in-game overlay",
    "functions": {
      "vkNegotiateLoaderLayerInterfaceVersion": "ingame_overlay_vkNegotiateLoaderLayerInterfaceVersion"
    },
    "disable_environment": {
      "MYAPP_OVERLAY_DISABLE": "1"
    }
  }
}`,
  },
} as const;
export type LibCodeId = keyof typeof LIB_CODE;

export type Block =
  | { p: string }
  | { code: LibCodeId; note?: string; /** Shown only until the crate has its first release. */ beforeRelease?: string }
  | { list: string[] }
  | { table: { head: string[]; rows: string[][] } }
  | { terms: [string, string][] };

export interface LibSection {
  id: string;
  title: string;
  blocks: Block[];
}

export interface LibDoc {
  title: string;
  menu: string;
  description: string;
  lead: string;
  status: string;
  highlights: { title: string; body: string }[];
  sections: LibSection[];
}

export interface LibsPage {
  label: string;
  contents: string;
  release: string;
  noRelease: string;
  license: string;
  copy: string;
  copied: string;
  source: string;
  docsRs: string;
  crates: string;
  issues: string;
  changelog: string;
  alsoTitle: string;
  pages: Record<LibId, LibDoc>;
}

const yes = "✓";
const no = "–";

export const libsPage: Record<"de" | "en", LibsPage> = {
  de: {
    label: "Bibliothek",
    contents: "Auf dieser Seite",
    release: "Aktuelle Version",
    noRelease: "Noch kein Release",
    license: "Lizenz",
    copy: "Kopieren",
    copied: "Kopiert",
    source: "Quellcode",
    docsRs: "API-Referenz auf docs.rs",
    crates: "crates.io",
    issues: "Ideen und Fehler",
    changelog: "Changelog",
    alsoTitle: "Auch aus Mumcord",
    pages: {
      hwcodec: {
        title: "hwcodec",
        menu: "AV1 und VP9 kodieren, ohne FFmpeg",
        description: "hwcodec ist eine Rust-Bibliothek für AV1- und VP9-Video in Echtzeit: NVENC, Quick Sync, AMF und VA-API in Hardware, SVT-AV1, libvpx und dav1d in Software.",
        lead: "AV1- und VP9-Video in Echtzeit für Rust, und zwar ohne FFmpeg. Hardware-Encoder (NVENC, Quick Sync, AMF, VA-API) und Software-Codecs (SVT-AV1, libvpx, dav1d) stecken hinter einer Schnittstelle. Mumcord nutzt hwcodec für Bildschirm teilen und Kamera.",
        status: "Version 0.1, best effort. Wir selbst haben bisher nur einen Teil der Hardware getestet.",
        highlights: [
          { title: "Eine Schnittstelle", body: "Ein Encoder ist ein `VideoEncoder`, egal ob er auf der Grafikkarte oder der CPU läuft. `open_best_encoder` nimmt den besten, der auf diesem Rechner wirklich funktioniert." },
          { title: "Ohne FFmpeg", body: "Die Treiber-Bibliotheken der Grafikkarte lädt hwcodec erst zur Laufzeit. Dein Programm startet also auch auf Rechnern ohne passende GPU und fällt dann auf Software zurück." },
          { title: "Für Live-Video gebaut", body: "Niedrige Latenz, bis 120 fps, und Auflösung und Bitrate änderst du im laufenden Betrieb. AV1 und VP9 kommen mit drei zeitlichen Ebenen, so kann ein Sender für einzelne Zuschauer Ebenen weglassen, ohne neu zu kodieren." },
          { title: "Sagt, was geht und warum nicht", body: "`detect_encoders` prüft jeden Encoder und nennt Gerät, Treiberversion oder den Grund, warum er hier nicht läuft." },
          { title: "Nur, was du brauchst", body: "Jeder Codec ist ein Cargo-Feature. Ohne Features braucht der Build keinen C-Compiler, kein libclang und kein pkg-config." },
          { title: "Still", body: "Die Bibliothek speichert nichts und schreibt nichts auf die Konsole. Diagnosen laufen über das `log`-Crate." },
        ],
        sections: [
          {
            id: "installation",
            title: "Installation",
            blocks: [
              { code: "hwcodecInstall" },
              { p: "Standardmäßig sind alle Codecs an. Brauchst du nur ein paar, schalte die Standard-Features ab und such sie dir selbst aus:" },
              { code: "hwcodecSubset", note: "Der erste Build dauert ein paar Minuten, weil er die mitgelieferten Codec-Quellen kompiliert." },
            ],
          },
          {
            id: "schnellstart",
            title: "Schnellstart",
            blocks: [
              { p: "Welche AV1-Encoder laufen auf diesem Rechner?" },
              { code: "hwcodecDetect" },
              { p: "Den besten Encoder öffnen, Hardware zuerst, Software als Rückfall. Eine eigene Reihenfolge gibst du mit `Some(&[EncoderKind::Software])` vor, und `default_order(codec)` liefert dir die Standard-Reihenfolge." },
              { code: "hwcodecBest" },
              { p: "Die Beispiele im Repository laufen direkt. `encode_decode` kodiert und dekodiert in Software und braucht keine Grafikkarte:" },
              { code: "hwcodecRun" },
            ],
          },
          {
            id: "plattformen",
            title: "Encoder und Plattformen",
            blocks: [
              {
                table: {
                  head: ["Encoder", "Windows", "Linux", "macOS", "Codecs"],
                  rows: [
                    ["NVIDIA NVENC", yes, yes, no, "AV1"],
                    ["VA-API (Mesa AMD, Intel Media Driver)", no, yes, no, "AV1, VP9"],
                    ["AMD AMF", yes, no, no, "AV1"],
                    ["Intel Quick Sync (oneVPL)", yes, no, no, "AV1, VP9"],
                    ["Software (SVT-AV1, libvpx)", yes, yes, yes, "AV1, VP9"],
                  ],
                },
              },
              { p: "In 0.1 wird in Software dekodiert, mit dav1d für AV1 und libvpx für VP9. Auf macOS gibt's bisher nur Software, VideoToolbox ist geplant. FreeBSD ist best effort und ungetestet, Android und iOS werden nur kompiliert." },
            ],
          },
          {
            id: "features",
            title: "Cargo-Features",
            blocks: [
              {
                table: {
                  head: ["Feature", "Schaltet ein"],
                  rows: [
                    ["`nvenc`", "NVIDIA NVENC (Windows, Linux)"],
                    ["`amf`", "AMD AMF (Windows)"],
                    ["`qsv`", "Intel Quick Sync über oneVPL (Windows)"],
                    ["`vaapi`", "VA-API (Linux)"],
                    ["`svt-av1`", "AV1-Encoder in Software (SVT-AV1)"],
                    ["`libvpx`", "VP9-Encoder und -Decoder"],
                    ["`dav1d`", "AV1-Decoder"],
                  ],
                },
              },
              { p: "Hardware-Features werden auf anderen Plattformen zu nichts kompiliert. Fehlt ein Codec, gibt es seinen Typ nicht, und `open_best_encoder` oder `open_software_decoder` liefern `Error::NotBuilt`." },
            ],
          },
          {
            id: "bauen",
            title: "Bauen",
            blocks: [
              { list: ["C- und C++-Compiler, make, perl, cmake, meson, ninja und libclang", "nasm auf x86", "Windows x86_64 (MSVC): fertige statische Bibliotheken, nur libclang wird gebraucht. `HWCODEC_NO_DOWNLOAD=1` verbietet den Download.", "Eigene Bibliotheken: `LIBVPX_STATIC_DIR`, `SVTAV1_STATIC_DIR`, `DAV1D_STATIC_DIR`, `HWENC_SDK_DIR` oder `HWCODEC_USE_SYSTEM_LIBS=1`"] },
            ],
          },
          {
            id: "api",
            title: "Die wichtigsten Typen",
            blocks: [
              {
                terms: [
                  ["Codec", "`Vp9` oder `Av1`"],
                  ["EncoderConfig", "Breite, Höhe, fps und Bitrate, dazu zeitliche Ebenen, Threads und Maximalgröße"],
                  ["VideoEncoder", "Kodiert Frames und ändert Auflösung und Bitrate im Betrieb"],
                  ["VideoDecoder", "Dekodiert AV1 oder VP9 zu `I420Frame`"],
                  ["open_best_encoder", "Öffnet den ersten funktionierenden Encoder einer Reihenfolge"],
                  ["detect_encoders", "Prüft alle Hardware-Encoder und liefert einen `EncoderReport` je Encoder"],
                  ["convert", "Farbumrechnung, etwa `bgra_to_i420` für Bildschirmaufnahmen"],
                  ["selftest", "Misst, ob AV1 in Software auf dieser CPU in Echtzeit läuft"],
                ],
              },
              { p: "Die vollständige Referenz mit allen Typen steht auf docs.rs." },
            ],
          },
          {
            id: "getestet",
            title: "Getestete Hardware",
            blocks: [
              { p: "Getestet haben wir bisher VA-API mit AV1 auf einer AMD Radeon RX 9070 XT unter Linux (Mesa 26.2.5). NVENC, AMF, Quick Sync und VA-API mit Intel oder VP9 sind noch ungetestet. Hast du so was im Rechner, führ `cargo run --example detect` aus und schick die Ausgabe in einem Issue." },
              { p: "Für 0.2 geplant: Dekodieren in Hardware und eine Qualitätsvorgabe." },
            ],
          },
        ],
      },
      bgmatte: {
        title: "bgmatte",
        menu: "Kamera-Hintergründe in Echtzeit",
        description: "bgmatte ist eine Rust-Bibliothek für Hintergrund-Unschärfe und Hintergrundbilder bei Kamerabildern: Personen-Segmentierung mit ONNX Runtime, saubere Kanten, ohne Flackern.",
        lead: "Hintergrund-Unschärfe und Hintergrundbilder für Kamerabilder in Echtzeit, in Rust. Die Person erkennt ein mitgeliefertes Segmentierungsmodell über ONNX Runtime auf der CPU, Kanten und Übergänge bleiben sauber. Mumcord nutzt bgmatte für die Kamera-Hintergründe.",
        status: "Version 0.4, best effort. Bisher auf wenigen Rechnern gemessen, Berichte sind also willkommen.",
        highlights: [
          { title: "Personen-Segmentierung", body: "Der MediaPipe Selfie Segmenter läuft über ONNX Runtime auf der CPU. Beide Modelle sind dabei, nichts wird beim Bauen oder zur Laufzeit heruntergeladen." },
          { title: "Saubere Kanten", body: "Ein Guided Filter legt die Maske in voller Auflösung an Haare und Schultern, und eine zeitliche Glättung nimmt das Flackern, ohne Geisterbilder." },
          { title: "Unschärfe oder Bild", body: "Hintergrund mit einstellbarer Stärke unscharf oder durch ein Bild ersetzt, mit einem Light Wrap, der die Farbe des Hintergrunds an die Kante der Person bringt." },
          { title: "Passt sich an", body: "Qualität Auto, Best oder Light. Auto misst, was der Rechner schafft, und schaltet zurück, wenn er nicht mitkommt oder auf Akku läuft." },
          { title: "Bild rein, Bild raus", body: "NV12 direkt an Ort und Stelle, RGB oder RGBA. Einmal warm, braucht ein Frame keine einzige Speicheranforderung." },
          { title: "Schnell", body: "Etwa 8 ms pro 720p-Frame auf der vollen Stufe und unter 5 ms auf der leichten, auf einem CPU-Kern." },
        ],
        sections: [
          { id: "installation", title: "Installation", blocks: [
            { code: "bgmatteInstall", beforeRelease: "bgmatte ist noch nicht auf crates.io. Bis dahin steht der Quellcode auf GitHub." },
            { p: "bgmatte bringt ONNX Runtime nicht mit und lädt es auch nie herunter. Deine Anwendung liefert die Bibliothek (Version 1.23 oder neuer, getestet mit 1.23.2), und bgmatte lädt sie zur Laufzeit. Fehlt sie, startet dein Programm trotzdem. Die Effekte melden dann `Error::Unavailable` mit dem Grund, und die Bilder bleiben unverändert." },
            { p: "Seit 0.3.0 ist das Cargo-Feature `onnx` standardmäßig an. Mit `default-features = false` bleiben die ONNX-Anbindung und die mitgelieferten Modelle aus dem Build: `Pipeline`, `Effects::with_segmenters`, eigene `Segmenter`, Hintergrundbilder und die Qualitätssteuerung funktionieren weiter, `OnnxSegmenter`, `Effects::new`, `init_runtime` und `availability` brauchen das Feature." },
          ] },
          { id: "schnellstart", title: "Schnellstart", blocks: [
            { p: "Den Hintergrund jedes Kamerabilds unscharf machen:" },
            { code: "bgmatteBlur" },
            { p: "Den Hintergrund stattdessen durch ein Bild ersetzen:" },
            { code: "bgmatteImage" },
            { p: "`Effects::set_background`, `set_quality` und `set_on_battery` ändern den Effekt, während weiter Bilder kommen. Die Beispiele im Repository zeigen ganze Programme:" },
            { code: "bgmatteRun" },
          ] },
          { id: "onnx-runtime", title: "ONNX Runtime finden", blocks: [
            { list: ["`bgmatte::init_runtime(path)` mit dem Pfad zur Bibliothek, etwa neben deinem Programm. Vor dem ersten Bild aufrufen.", "Die Umgebungsvariable `ORT_DYLIB_PATH`.", "Der Bibliotheksname der Plattform (`onnxruntime.dll`, `libonnxruntime.so`, `libonnxruntime.dylib`) im Suchpfad des Systems."] },
            { p: "Die offiziellen CPU-Builds gibt es in den ONNX-Runtime-Releases von Microsoft. `bgmatte::availability()` sagt, ob das Laden geklappt hat und warum nicht." },
          ] },
          { id: "bilder", title: "Bildformate", blocks: [
            { table: { head: ["Format", "Aufbau", "Verarbeitung"], rows: [["NV12", "Y-Ebene, dann U/V verschränkt in halber Auflösung; BT.601 limited range, mit `Pipeline::with_encoding` auch BT.709 oder full range", "An Ort und Stelle"], ["RGB", "3 Byte pro Pixel", "Nach NV12 umgerechnet, verarbeitet, geänderte Pixel zurück"], ["RGBA", "4 Byte pro Pixel", "Wie RGB; Alpha bleibt unberührt"]] } },
            { p: "Seit 0.3.0 verarbeitet `Pipeline::with_encoding` mit `YuvEncoding` NV12-Bilder in BT.601 oder BT.709, jeweils limited oder full range, ohne sie umzurechnen. `Pipeline::new` bleibt bei BT.601 limited range. Seit 0.4.0 geht das auch mit `Effects`: `Effects::set_encoding` setzt die Kodierung, sobald das Kameraformat bekannt ist, und `Effects::reset_history` leert die Glättung nach einem Sprung wie einem Kamerawechsel." },
            { p: "Zeilen müssen lückenlos liegen, beide Seiten mindestens 64 Pixel und durch 8 teilbar. Pixel der Person behalten in jedem Format exakt ihre Werte. Übergib die Bilder einer Kamera der Reihe nach mit ihrem Aufnahmezeitpunkt, denn die Glättung merkt sich den Verlauf." },
          ] },
          { id: "qualitaet", title: "Qualitätsstufen", blocks: [
            { table: { head: ["Einstellung", "Verhalten"], rows: [["`Quality::Best`", "Immer die volle Stufe: quadratisches Modell bei jedem Bild, Guided-Filter-Kanten, Light Wrap bei Bildern, feinere Unschärfe."], ["`Quality::Light`", "Immer die leichte Stufe: Querformat-Modell mit 15 fps, einfachere Kanten, gröbere Unschärfe. Etwa die halbe Arbeit."], ["`Quality::Auto`", "Misst die volle Stufe auf den ersten Bildern und behält sie, wenn sie in 60 % des Bildintervalls passt. Schaltet nach 3 s über dem Budget oder auf Akku zurück und nach 30 s darunter am Netz wieder hoch."]] } },
          ] },
          { id: "leistung", title: "Leistung", blocks: [
            { table: { head: ["Fall", "Median", "Davon Modell"], rows: [["Volle Stufe, Unschärfe", "8,3 ms", "3,5 ms"], ["Volle Stufe, Bild", "6,5 ms", "3,5 ms"], ["Leichte Stufe, Unschärfe", "4,7 ms", "0,8 ms"], ["Leichte Stufe, Bild", "2,9 ms", "0,8 ms"], ["Volle Stufe, Unschärfe, RGBA-Bild", "16,3 ms", "3,5 ms"]] } },
            { p: "Median pro 1280×720-Bild mit `cargo run --release --example bench` auf einem AMD Ryzen 7 5800X3D (ein Kern für das Modell), ONNX Runtime 1.23.2 unter Linux." },
          ] },
          { id: "api", title: "Die wichtigsten Typen", blocks: [
            { terms: [["Effects", "Der Effekt für eine Kamera: Hintergrund, Qualität, Akku-Modus und Statistiken"], ["Config", "Bildrate und Hintergrund zum Start"], ["Background", "`Blur { strength }` oder `Image(Arc<BackgroundImage>)`"], ["Frame", "Ein Bild als NV12, RGB oder RGBA"], ["Pipeline", "Die Arbeit an einem Bild, eine pro Bildgröße"], ["Segmenter, OnnxSegmenter", "Erzeugt die Maske; eigene Umsetzungen sind möglich, etwa für Tests"], ["LevelController", "Macht aus gemessenen Bildzeiten eine Stufe"]] },
            { p: "Die vollständige Referenz steht in der API-Dokumentation (`cargo doc --open`)." },
          ] },
          { id: "grenzen", title: "Grenzen und Modelle", blocks: [
            { list: ["Nur CPU: GPU-Execution-Provider von ONNX Runtime nutzt 0.4 nicht.", "Gemacht für Videocalls: ein oder zwei Leute nah an der Kamera. Viele Leute weit weg oder gar niemand geben schwache Masken.", "Bildseiten durch 8 teilbar, Zeilen ohne Auffüllung.", "RGB- und RGBA-Bilder brauchen etwa doppelt so lange wie NV12."] },
            { p: "Die beiden Modelle sind der MediaPipe Selfie Segmenter von Google (256×256 und 256×144) in den ONNX-Fassungen der ONNX Community, unter Apache-2.0. Wer bgmatte ausliefert, sollte die NOTICE-Datei mitliefern." },
          ] },
        ],
      },
      overlay: {
        title: "ingame-overlay",
        menu: "Dein Overlay in Linux-Spielen",
        description: "ingame-overlay ist eine Rust-Bibliothek für ein Overlay in Linux-Spielen: ein Vulkan-Layer, ein OpenGL-Hook und der lokale Kanal, der beide versorgt.",
        lead: "Ein In-Game-Overlay für Linux-Spiele, in Rust. Ein Vulkan-Layer und ein OpenGL-Hook per LD_PRELOAD zeichnen das Overlay deiner Anwendung im Spiel, ein lokaler Kanal versorgt sie. Mumcord zeigt damit beim Spielen, wer gerade spricht.",
        status: "Version 0.1. Aus Mumcord herausgelöst, wo es seit mehreren Versionen im Spiel zeigt, wer spricht.",
        highlights: [
          {"title": "Vulkan", "body": "Ein impliziter Layer, den jedes Vulkan-Spiel lädt, auch DXVK- und VKD3D-Spiele unter Wine oder Proton. Er erreicht Spiele im Container der Steam Linux Runtime."},
          {"title": "OpenGL", "body": "Dieselbe Bibliothek, per `LD_PRELOAD` geladen, zeichnet in `glXSwapBuffers` und `eglSwapBuffers`."},
          {"title": "Dein Inhalt, dein Renderer", "body": "Der Kanal transportiert beliebige Bytes. Deine Anwendung legt fest, was sie bedeuten, und deine Layer-Bibliothek macht daraus ein Bild, sobald sie sich ändern, nie pro Frame."},
          {"title": "Nie im Weg", "body": "Das Overlay zeichnet nur. Es nimmt nie Eingaben an, und bei jedem Fehler zeichnet es einfach nichts, das Spiel läuft weiter."},
          {"title": "Bremst das Spiel nie", "body": "Kanal und Rendering laufen in einem Hintergrund-Thread. Der Render-Thread holt sich nur das fertige Bild."},
          {"title": "Nur derselbe Benutzer", "body": "Der Endpunkt ist ein abstrakter Unix-Socket. Beide Seiten prüfen den Benutzer der Gegenseite und weisen alle anderen ab."},
        ],
        sections: [
          { id: "installation", title: "Installation", blocks: [
            {"code": "overlayInstall"},
            {"p": "Die Anwendungsseite braucht sonst nichts. Die Spielseite ist ein eigenes Crate mit `crate-type = [\"cdylib\"]`, das `ingame-overlay` mit dem Feature `layer` einbindet."},
          ] },
          { id: "how-it-works", title: "So greift es ineinander", blocks: [
            {"list": ["Das Spiel lädt deine Layer-Bibliothek, über das Vulkan-Manifest oder `LD_PRELOAD`. Beim ersten Frame startet der Layer einen Hintergrund-Thread, der sich mit deiner Anwendung verbindet und sagt, welches Spiel es ist (`Hello`: Grafik-API, PID, Steam-App-ID, Name der ausführbaren Datei).", "Der `server::Provider` deiner Anwendung entscheidet pro Spiel, was gezeigt wird, und gibt es als Bytes zurück. Der Server schickt Änderungen, alle 100 ms geprüft, und jede Sekunde einen Heartbeat.", "Auf der Spielseite macht deine `render`-Funktion aus den Bytes ein `Image` in RGBA mit vormultipliziertem Alpha, dazu eine Ecke und einen Abstand. Der Render-Thread lädt es einmal hoch und zeichnet es über jeden angezeigten Frame."]},
          ] },
          { id: "quick-start", title: "Schnellstart", blocks: [
            {"p": "Lege deine Namen einmal fest. Beide Seiten müssen dieselben Werte nutzen:"},
            {"code": "overlayApp"},
            {"p": "Die Anwendungsseite, unter Linux:"},
            {"code": "overlayServer"},
            {"p": "Die Spielseite, im eigenen `cdylib`-Crate:"},
            {"code": "overlayLayer"},
            {"p": "Rufe `export_layer!` nie in deiner Anwendung selbst auf: Es exportiert `glXSwapBuffers` und Verwandte, die dann deine eigenen GL-Funktionen ersetzen würden."},
            {"p": "Im Repository liegt ein vollständiges Paar zum Ausprobieren, `demo_app` und `demo_layer`: eine Pegelanzeige, die oben rechts steigt und fällt."},
            {"code": "overlayDemo"},
          ] },
          { id: "vulkan-layer", title: "Den Vulkan-Layer installieren", blocks: [
            {"p": "Der Vulkan-Loader findet implizite Layer über JSON-Manifeste. Für einen Benutzer schreibst du das Manifest nach `$XDG_DATA_HOME/vulkan/implicit_layer.d/` (standardmäßig `~/.local/share/vulkan/implicit_layer.d/`); ein Systempaket kann `/usr/share/vulkan/implicit_layer.d/` nutzen. Jedes danach gestartete Vulkan-Programm lädt den Layer."},
            {"code": "overlayManifest"},
            {"list": ["`name` wählst du selbst. Er muss mit `VK_LAYER_` beginnen und auf dem System eindeutig sein.", "`library_path` muss absolut sein. Zeig auf eine Kopie der Bibliothek, die an ihrem Ort bleibt, denn laufende Spiele halten sie geladen: Ein Update oder das Entfernen deiner Anwendung darf ihnen die Datei nie wegziehen.", "`functions.vkNegotiateLoaderLayerInterfaceVersion` muss genau `ingame_overlay_vkNegotiateLoaderLayerInterfaceVersion` lauten.", "Mit `disable_environment` schaltet jemand das Overlay für ein einzelnes Spiel ab, etwa als Steam-Startoption: `MYAPP_OVERLAY_DISABLE=1 %command%`.", "Entferne das Manifest, wenn das Overlay ganz abgeschaltet wird. Dann lädt kein Spiel den Layer.", "Ob ein Spiel den Layer geladen hat, zeigt `VK_LOADER_DEBUG=layer`; `MYAPP_OVERLAY_DEBUG=1` schreibt die Diagnose des Layers auf stderr des Spiels. Sie enthält Größen und Zähler, nie deinen Inhalt."]},
          ] },
          { id: "opengl", title: "OpenGL-Spiele", blocks: [
            {"p": "OpenGL-Spiele laden keine Vulkan-Layer. Starte sie mit vorgeladener Bibliothek, etwa als Steam-Startoption: `LD_PRELOAD=\"$LD_PRELOAD:/usr/lib/myapp/libmyapp_overlay_layer.so\" %command%`."},
            {"p": "Programme, die die Swap-Funktion per `dlsym` über ihr eigenes Bibliotheks-Handle suchen, werden nicht erreicht. In einem Prozess kann nur eine Bibliothek auf Basis dieses Crates OpenGL abfangen, die zuerst vorgeladene gewinnt. Vulkan-Layer mehrerer Anwendungen laufen nebeneinander."},
          ] },
          { id: "behaviour", title: "Worauf du dich verlassen kannst", blocks: [
            {"terms": [["Eingaben gehen durch", "Der Layer zeichnet nur. Er liest, greift, filtert oder verzögert nie Tastatur, Maus oder Controller und ändert weder Fenster noch Mauszeiger des Spiels."], ["Fällt sicher aus", "Läuft deine Anwendung nicht, wird sie beendet, stürzt ab oder hängt, zeichnet die Spielseite nichts: Eine geschlossene Verbindung beendet die Sitzung sofort, ein fehlender Heartbeat nach 3 Sekunden. Alle 2 Sekunden gibt es einen neuen Versuch."], ["Panics bleiben drin", "Jeder Einstiegspunkt fängt Panics ab, dein Renderer läuft in `catch_unwind`, und der Present- oder Swap-Aufruf des Spiels geht immer durch, auch wenn das Zeichnen scheitert."], ["Bremst das Spiel nie", "Der Render-Thread holt das fertige Bild mit `try_lock` und behält das vorherige, wenn es gerade belegt ist."], ["Nur derselbe Benutzer", "Der Endpunkt ist ein abstrakter Unix-Socket (`@<id>-<uid>`), erreichbar aus der Steam Linux Runtime und aus Flatpak. Beide Seiten prüfen die UID der Gegenseite mit `SO_PEERCRED` und weisen andere Benutzer ab."], ["Begrenzte Eingabe", "Jede Nachricht ist höchstens 64 KiB groß. Jede Länge wird geprüft, und alles Fehlerhafte schließt die Verbindung."]]},
          ] },
          { id: "anti-cheat", title: "Anti-Cheat", blocks: [
            {"p": "Lies vor dem Ausliefern `ANTI-CHEAT.md` im Repository. Der Layer ist Code im Prozess des Spiels, dieselbe Technik wie das Steam-Overlay oder MangoHud, und manche Anti-Cheat-Systeme lehnen das ab oder bestrafen es. Lass das Overlay für Spiele, die dafür bekannt sind, standardmäßig aus, und sag es den Leuten klar."},
          ] },
          { id: "platforms", title: "Plattformen", blocks: [
            {"table": {"head": ["Plattform", "Was geht"], "rows": [["Linux", "Alles: Server, Client und Layer"], ["Windows", "Protokoll, Client und der Named-Pipe-Endpunkt lassen sich bauen, für einen späteren Grafik-Hook. Kein Server, kein Layer."], ["macOS und andere", "Das Protokoll lässt sich bauen; der Client meldet `Unsupported`."]]}},
          ] },
        ],
      },
      protocol: {
        title: "mumble-client-protocol",
        menu: "Das Mumble-Protokoll für Rust",
        description: "mumble-client-protocol ist die Client-Seite des Mumble-Protokolls für Rust: TLS-Steuerkanal, Serverzustand, verschlüsselte UDP-Sprache und Server-Abfragen.",
        lead: "Die Client-Seite des Mumble-Protokolls für Rust. Drin sind der TLS-Steuerkanal, alle Protobuf-Nachrichten, der Serverzustand und die verschlüsselte Sprachübertragung über UDP. Mumcords ganze Verbindung zum Server läuft darauf, und du kannst damit eigene Clients und Bots bauen.",
        status: "Version 0.3. Bis 1.0 kann sich die Schnittstelle noch ändern, Änderungen stehen im Changelog.",
        highlights: [
          { title: "Steuerkanal", body: "TLS mit optionalem Client-Zertifikat, Anmeldung und jede Protobuf-Nachricht. Befehle gehen über einen `Handle`, alles vom Server kommt als `Event`. Ob du einem Zertifikat traust, entscheidest du selbst. Seit 0.5.0 nutzt die Verbindung den Post-Quanten-Schlüsselaustausch X25519MLKEM768, wenn der Server ihn kann (OpenSSL 3.5 oder neuer)." },
          { title: "Serverzustand", body: "Kanalbaum, Nutzer und Server-Einstellungen bleiben automatisch aktuell." },
          { title: "Befehle", body: "Textnachrichten, Kanäle betreten und verwalten, Flüstern und Rufen, Kanälen zuhören, ACLs, Kick und Bann, Bannliste, registrierte Nutzer, Rechte und Plugin-Daten." },
          { title: "Sprache über UDP", body: "Verschlüsselt mit OCB2-AES128, im alten und im Protobuf-Paketformat. Ist UDP blockiert, geht die Sprache durch den TCP-Tunnel und kehrt zurück, sobald UDP wieder geht." },
          { title: "Server-Abfrage", body: "Version, Nutzerzahl und Limit per UDP-Ping, ohne sich zu verbinden. Eigenen Netzwerkcode hat das nicht, das Datagramm schickst du selbst." },
          { title: "Rate-Limits eingebaut", body: "Nachrichten, die der Server begrenzt, gehen erst gebündelt und dann in einer Warteschlange raus. `Handle::disconnect` sendet vorher alles ab." },
        ],
        sections: [
          {
            id: "installation",
            title: "Installation",
            blocks: [
              { code: "protocolInstall", note: "Die Bibliothek braucht tokio. TLS läuft über rustls mit aws-lc-rs, ganz ohne OpenSSL. Seit 0.5.0 braucht der Build dafür einen C-Compiler und auf manchen Zielen CMake. Die Protobuf-Dateien werden ohne installiertes protoc gebaut." },
            ],
          },
          {
            id: "schnellstart",
            title: "Schnellstart",
            blocks: [
              { p: "Verbinden und Textnachrichten mitlesen:" },
              { code: "protocolConnect" },
              { p: "Das Beispiel `text_bot` antwortet auf `!ping`:" },
              { code: "protocolBot" },
              { p: "Texte, Namen und Kommentare vom Server sind nicht vertrauenswürdig. Bereinige sie, bevor du sie als HTML anzeigst." },
            ],
          },
          {
            id: "kompatibilitaet",
            title: "Kompatibilität",
            blocks: [
              { p: "Die Bibliothek spricht mit normalen, unveränderten Mumble-Servern und ist live gegen Mumble 1.5, 1.4 und 1.3 getestet. Was einen neueren Server braucht, etwa Kanälen zuhören oder Plugin-Daten, lehnt sie auf älteren mit einem Fehler ab. Seit 0.2 kennt sie auch, was das Mumble-1.6-Protokoll neu mitbringt. Das sind die Absage eines Servers, der gerade keine neuen Verbindungen annimmt, getrennte Bann-Angaben für Zertifikat und Adresse und die laufende Paketstatistik. Seit 0.3 empfängt sie die Menüeinträge, die ein Server festlegt (Context Actions), und löst sie aus. Seit 0.4 markiert sie Sprache als Echtzeit-Verkehr (DSCP EF), wie der originale Mumble-Client. Router und WLAN schicken sie dann vor großen Downloads durch." },
            ],
          },
          {
            id: "nicht-enthalten",
            title: "Nicht enthalten",
            blocks: [
              { list: ["Audio aufnehmen und abspielen, der Opus-Codec, Jitter-Buffer und Mischen: Die Übertragung trägt fertig kodierte Opus-Frames.", "Oberfläche", "Server-Code"] },
              { p: "Das macht Mumcord selbst, oben auf der Bibliothek." },
            ],
          },
          {
            id: "api",
            title: "Die wichtigsten Typen",
            blocks: [
              {
                terms: [
                  ["connect", "Baut die Verbindung auf und meldet an; liefert eine `Connection` mit `events` und `Handle`"],
                  ["ConnectConfig", "Host, Port, Name, Passwort, Zugangs-Tokens, Identität, Zertifikatsprüfung und Login-Timeout"],
                  ["Handle", "Befehle an den Server, dazu `flush`, `disconnect` und `closed`"],
                  ["Event", "Alles, was vom Server kommt, etwa `TextMessage` oder `Disconnected`"],
                  ["ServerState", "Kanäle, Nutzer und Server-Infos, immer aktuell"],
                  ["voice::VoiceTransport", "Sprache senden und empfangen über UDP oder den TCP-Tunnel, mit Statistiken"],
                  ["query", "`encode_query` und `decode_answer` für den Server-Ping"],
                  ["CertVerifier, cert_hash", "Zertifikate prüfen und anpinnen"],
                  ["PacketTap", "Pakete beobachten, etwa für einen Paket-Inspektor"],
                ],
              },
              { p: "Die vollständige Referenz mit allen Typen steht auf docs.rs." },
            ],
          },
          {
            id: "tests",
            title: "Tests gegen echte Server",
            blocks: [
              { p: "Das Repository bringt Mumble-Server 1.3, 1.4 und 1.5 in Docker mit (`testenv/`). Die Live-Tests laufen so:" },
              { code: "protocolTests" },
            ],
          },
        ],
      },
    },
  },
  en: {
    label: "Library",
    contents: "On this page",
    release: "Latest version",
    noRelease: "No release yet",
    license: "License",
    copy: "Copy",
    copied: "Copied",
    source: "Source code",
    docsRs: "API reference on docs.rs",
    crates: "crates.io",
    issues: "Ideas and bugs",
    changelog: "Changelog",
    alsoTitle: "Also from Mumcord",
    pages: {
      hwcodec: {
        title: "hwcodec",
        menu: "AV1 and VP9 encoding, no FFmpeg",
        description: "hwcodec is a Rust library for realtime AV1 and VP9 video: NVENC, Quick Sync, AMF and VA-API in hardware, SVT-AV1, libvpx and dav1d in software.",
        lead: "Realtime AV1 and VP9 video for Rust, no FFmpeg needed. Hardware encoders (NVENC, Quick Sync, AMF, VA-API) and software codecs (SVT-AV1, libvpx, dav1d) sit behind one interface. Mumcord uses hwcodec for screen sharing and the camera.",
        status: "Version 0.1, best effort. We've only tested part of the hardware ourselves.",
        highlights: [
          { title: "One interface", body: "An encoder is a `VideoEncoder`, whether it runs on the GPU or the CPU. `open_best_encoder` picks the best one that really works on this machine." },
          { title: "No FFmpeg", body: "hwcodec only loads the GPU driver libraries at runtime. So your program still starts on a machine without a matching GPU and just falls back to software." },
          { title: "Built for live video", body: "Low latency, up to 120 fps, and you can change resolution and bitrate on the fly. AV1 and VP9 come with three temporal layers, so a sender can drop layers for single viewers without re-encoding." },
          { title: "Says what works and why not", body: "`detect_encoders` checks every encoder and names the device, the driver version or the reason it doesn't run here." },
          { title: "Only what you need", body: "Every codec is a Cargo feature. Without features the build needs no C compiler, no libclang and no pkg-config." },
          { title: "Quiet", body: "The library stores nothing and prints nothing to the console. Diagnostics go through the `log` crate." },
        ],
        sections: [
          {
            id: "installation",
            title: "Installation",
            blocks: [
              { code: "hwcodecInstall" },
              { p: "All codecs are on by default. Need only some? Turn off the default features and pick your own:" },
              { code: "hwcodecSubset", note: "The first build takes a few minutes because it compiles the bundled codec sources." },
            ],
          },
          {
            id: "quick-start",
            title: "Quick start",
            blocks: [
              { p: "Which AV1 encoders work on this machine?" },
              { code: "hwcodecDetect" },
              { p: "Open the best encoder, hardware first, with software as the fallback. You can pass your own order with `Some(&[EncoderKind::Software])`, and `default_order(codec)` gives you the default one." },
              { code: "hwcodecBest" },
              { p: "The examples in the repository run as they are. `encode_decode` encodes and decodes in software and needs no GPU:" },
              { code: "hwcodecRun" },
            ],
          },
          {
            id: "platforms",
            title: "Encoders and platforms",
            blocks: [
              {
                table: {
                  head: ["Encoder", "Windows", "Linux", "macOS", "Codecs"],
                  rows: [
                    ["NVIDIA NVENC", yes, yes, no, "AV1"],
                    ["VA-API (Mesa AMD, Intel media driver)", no, yes, no, "AV1, VP9"],
                    ["AMD AMF", yes, no, no, "AV1"],
                    ["Intel Quick Sync (oneVPL)", yes, no, no, "AV1, VP9"],
                    ["Software (SVT-AV1, libvpx)", yes, yes, yes, "AV1, VP9"],
                  ],
                },
              },
              { p: "In 0.1 decoding happens in software, with dav1d for AV1 and libvpx for VP9. macOS only has software so far, VideoToolbox is planned. FreeBSD is best effort and untested, and Android and iOS are only compile-checked." },
            ],
          },
          {
            id: "features",
            title: "Cargo features",
            blocks: [
              {
                table: {
                  head: ["Feature", "Enables"],
                  rows: [
                    ["`nvenc`", "NVIDIA NVENC (Windows, Linux)"],
                    ["`amf`", "AMD AMF (Windows)"],
                    ["`qsv`", "Intel Quick Sync through oneVPL (Windows)"],
                    ["`vaapi`", "VA-API (Linux)"],
                    ["`svt-av1`", "AV1 encoder in software (SVT-AV1)"],
                    ["`libvpx`", "VP9 encoder and decoder"],
                    ["`dav1d`", "AV1 decoder"],
                  ],
                },
              },
              { p: "Hardware features compile to nothing on other platforms. When a codec is off, its type doesn't exist, and `open_best_encoder` or `open_software_decoder` return `Error::NotBuilt`." },
            ],
          },
          {
            id: "building",
            title: "Building",
            blocks: [
              { list: ["C and C++ compiler, make, perl, cmake, meson, ninja and libclang", "nasm on x86", "Windows x86_64 (MSVC): prebuilt static libraries, only libclang is needed. `HWCODEC_NO_DOWNLOAD=1` forbids the download.", "Your own libraries: `LIBVPX_STATIC_DIR`, `SVTAV1_STATIC_DIR`, `DAV1D_STATIC_DIR`, `HWENC_SDK_DIR` or `HWCODEC_USE_SYSTEM_LIBS=1`"] },
            ],
          },
          {
            id: "api",
            title: "The main types",
            blocks: [
              {
                terms: [
                  ["Codec", "`Vp9` or `Av1`"],
                  ["EncoderConfig", "Width, height, fps and bitrate, plus temporal layers, threads and maximum size"],
                  ["VideoEncoder", "Encodes frames and changes resolution and bitrate on the fly"],
                  ["VideoDecoder", "Decodes AV1 or VP9 to an `I420Frame`"],
                  ["open_best_encoder", "Opens the first working encoder of an order"],
                  ["detect_encoders", "Checks all hardware encoders and returns an `EncoderReport` for each"],
                  ["convert", "Colour conversion, such as `bgra_to_i420` for screen captures"],
                  ["selftest", "Measures whether software AV1 runs in real time on this CPU"],
                ],
              },
              { p: "The full reference with every type is on docs.rs." },
            ],
          },
          {
            id: "tested",
            title: "Tested hardware",
            blocks: [
              { p: "So far we've tested VA-API with AV1 on an AMD Radeon RX 9070 XT under Linux (Mesa 26.2.5). NVENC, AMF, Quick Sync and VA-API with Intel or VP9 are still untested. If you have that hardware, run `cargo run --example detect` and post the output in an issue." },
              { p: "Planned for 0.2: hardware decoding and a quality preset." },
            ],
          },
        ],
      },
      bgmatte: {
        title: "bgmatte",
        menu: "Camera backgrounds in real time",
        description: "bgmatte is a Rust library for background blur and background images in camera pictures: person segmentation with ONNX Runtime, clean edges, no flicker.",
        lead: "Realtime background blur and background replacement for camera pictures, in Rust. A bundled segmentation model finds the person through ONNX Runtime on the CPU, and edges and transitions stay clean. Mumcord uses bgmatte for its camera backgrounds.",
        status: "Version 0.4, best effort. Measured on only a few machines so far, so reports are welcome.",
        highlights: [
          { title: "Person segmentation", body: "The MediaPipe Selfie Segmenter runs through ONNX Runtime on the CPU. Both models are bundled; nothing is downloaded at build or run time." },
          { title: "Clean edges", body: "A guided filter snaps the mask to hair and shoulders at full resolution, and temporal smoothing removes flicker without ghosting." },
          { title: "Blur or image", body: "Blur the background with adjustable strength or replace it with a picture, with a light wrap that lets the background's colour touch the person's edge." },
          { title: "Adapts itself", body: "Quality Auto, Best or Light. Auto measures what the machine can do and steps down when it falls behind or runs on battery." },
          { title: "Frame in, frame out", body: "NV12 in place, RGB or RGBA. Once warmed up, processing a frame allocates nothing." },
          { title: "Fast", body: "About 8 ms per 720p frame at the full level and under 5 ms at the light level, on one CPU core." },
        ],
        sections: [
          { id: "installation", title: "Installation", blocks: [
            { code: "bgmatteInstall", beforeRelease: "bgmatte is not on crates.io yet. Until then the source code is on GitHub." },
            { p: "bgmatte doesn't ship ONNX Runtime and never downloads it. Your application provides the library (version 1.23 or newer, tested with 1.23.2), and bgmatte loads it at run time. If it's missing, your program still starts. The effects then report `Error::Unavailable` with the reason, and frames pass through unchanged." },
            { p: "Since 0.3.0 the Cargo feature `onnx` is on by default. With `default-features = false` the ONNX bindings and the bundled models are left out of the build: `Pipeline`, `Effects::with_segmenters`, your own `Segmenter`, background images and the quality control keep working, while `OnnxSegmenter`, `Effects::new`, `init_runtime` and `availability` need the feature." },
          ] },
          { id: "quick-start", title: "Quick start", blocks: [
            { p: "Blur the background of every camera frame:" },
            { code: "bgmatteBlur" },
            { p: "Replace the background with a picture instead:" },
            { code: "bgmatteImage" },
            { p: "`Effects::set_background`, `set_quality` and `set_on_battery` change the effect while frames keep coming. The examples in the repository show complete programs:" },
            { code: "bgmatteRun" },
          ] },
          { id: "onnx-runtime", title: "Finding ONNX Runtime", blocks: [
            { list: ["`bgmatte::init_runtime(path)` with the library's path, for example next to your executable. Call it before the first frame.", "The environment variable `ORT_DYLIB_PATH`.", "The platform's library name (`onnxruntime.dll`, `libonnxruntime.so`, `libonnxruntime.dylib`) on the system's library search path."] },
            { p: "The official CPU builds are in Microsoft's ONNX Runtime releases. `bgmatte::availability()` tells you whether loading worked and why not." },
          ] },
          { id: "frames", title: "Frames", blocks: [
            { table: { head: ["Format", "Layout", "How it is processed"], rows: [["NV12", "Y plane, then interleaved U/V at half resolution; BT.601 limited range, or BT.709 and full range with `Pipeline::with_encoding`", "In place"], ["RGB", "3 bytes per pixel", "Converted to NV12, processed, changed pixels converted back"], ["RGBA", "4 bytes per pixel", "Like RGB; alpha is left untouched"]] } },
            { p: "Since 0.3.0, `Pipeline::with_encoding` with `YuvEncoding` handles NV12 frames in BT.601 or BT.709, each in limited or full range, without converting them. `Pipeline::new` stays BT.601 limited range. Since 0.4.0 the same works with `Effects`: `Effects::set_encoding` sets the encoding once the camera format is known, and `Effects::reset_history` clears the smoothing after a jump such as a camera switch." },
            { p: "Rows must be tightly packed, both sides at least 64 pixels and divisible by 8. The person's pixels keep their exact values in every format. Feed one camera's frames in order, with their capture timestamps, because the smoothing keeps history." },
          ] },
          { id: "quality", title: "Quality levels", blocks: [
            { table: { head: ["Setting", "Behaviour"], rows: [["`Quality::Best`", "Always the full level: square model on every frame, guided-filter edges, light wrap for images, finer blur."], ["`Quality::Light`", "Always the light level: landscape model at 15 fps, simpler edges, coarser blur. About half the work."], ["`Quality::Auto`", "Measures the full level on the first frames and keeps it if it fits 60 % of the frame interval. Steps down after 3 s over budget or on battery, and back up after 30 s under budget on mains power."]] } },
          ] },
          { id: "performance", title: "Performance", blocks: [
            { table: { head: ["Case", "Median", "Model share"], rows: [["Full level, blur", "8.3 ms", "3.5 ms"], ["Full level, image", "6.5 ms", "3.5 ms"], ["Light level, blur", "4.7 ms", "0.8 ms"], ["Light level, image", "2.9 ms", "0.8 ms"], ["Full level, blur, RGBA frame", "16.3 ms", "3.5 ms"]] } },
            { p: "Median per 1280×720 frame from `cargo run --release --example bench` on an AMD Ryzen 7 5800X3D (one core for the model), with ONNX Runtime 1.23.2 on Linux." },
          ] },
          { id: "api", title: "The main types", blocks: [
            { terms: [["Effects", "The effect for one camera: background, quality, battery mode and stats"], ["Config", "Frame rate and background to start with"], ["Background", "`Blur { strength }` or `Image(Arc<BackgroundImage>)`"], ["Frame", "One picture as NV12, RGB or RGBA"], ["Pipeline", "The work on one frame, one per frame size"], ["Segmenter, OnnxSegmenter", "Makes the mask; your own implementation works too, for example in tests"], ["LevelController", "Turns measured frame times into a level"]] },
            { p: "The full reference is in the API documentation (`cargo doc --open`)." },
          ] },
          { id: "limits", title: "Limits and models", blocks: [
            { list: ["CPU only: 0.4 does not use ONNX Runtime's GPU execution providers.", "Made for video calls: one or two people near the camera. Several people far away, or nobody, give weak masks.", "Frame sides divisible by 8, rows without padding.", "RGB and RGBA frames take about twice the time of NV12."] },
            { p: "The two models are Google's MediaPipe Selfie Segmenter (256×256 and 256×144) in the ONNX Community's conversions, under Apache-2.0. Applications that ship bgmatte should ship the NOTICE file too." },
          ] },
        ],
      },
      overlay: {
        title: "ingame-overlay",
        menu: "Your overlay inside Linux games",
        description: "ingame-overlay is a Rust library for an overlay inside Linux games: a Vulkan layer, an OpenGL hook and the local channel that feeds them.",
        lead: "An in-game overlay for Linux games, in Rust. A Vulkan layer and an OpenGL LD_PRELOAD hook draw your application's overlay inside games, and a local channel feeds them. Mumcord uses it to show who is talking while you play.",
        status: "Version 0.1. Extracted from Mumcord, where it has shown who is talking inside games for several releases.",
        highlights: [
          {"title": "Vulkan", "body": "An implicit layer, so every Vulkan game loads it, including DXVK and VKD3D games under Wine or Proton. It reaches games inside the Steam Linux Runtime container."},
          {"title": "OpenGL", "body": "The same library, loaded with `LD_PRELOAD`, draws in `glXSwapBuffers` and `eglSwapBuffers`."},
          {"title": "Your content, your renderer", "body": "The channel carries opaque bytes. Your application decides what they mean, and your layer library turns them into an image whenever they change, never per frame."},
          {"title": "Never in the way", "body": "The overlay only draws. It never takes input, and any failure means it draws nothing while the game keeps running."},
          {"title": "Never blocks the game", "body": "The channel and the rendering run on a background thread. The render thread only picks up the finished image."},
          {"title": "Same user only", "body": "The endpoint is an abstract Unix socket. Both sides check the other side's user and refuse anyone else."},
        ],
        sections: [
          { id: "installation", title: "Installation", blocks: [
            {"code": "overlayInstall"},
            {"p": "The application side needs nothing else. The game side is a crate of its own with `crate-type = [\"cdylib\"]` that depends on `ingame-overlay` with the feature `layer`."},
          ] },
          { id: "how-it-works", title: "How it fits together", blocks: [
            {"list": ["The game loads your layer library, through the Vulkan manifest or `LD_PRELOAD`. On its first frame the layer starts a background thread that connects to your application and says which game it is (`Hello`: graphics API, pid, Steam app id, executable name).", "Your application's `server::Provider` decides per game what to show and returns it as bytes. The server sends changes, polled every 100 ms, and a heartbeat every second.", "On the game side your `render` function turns those bytes into a premultiplied RGBA `Image` plus a corner and a margin. The render thread uploads it once and draws it on top of every presented frame."]},
          ] },
          { id: "quick-start", title: "Quick start", blocks: [
            {"p": "Pick your names once. Both sides must use the same values:"},
            {"code": "overlayApp"},
            {"p": "The application side, on Linux:"},
            {"code": "overlayServer"},
            {"p": "The game side, in the separate `cdylib` crate:"},
            {"code": "overlayLayer"},
            {"p": "Never call `export_layer!` in your application binary: it exports `glXSwapBuffers` and friends, which would replace your own GL functions."},
            {"p": "The repository has a complete pair to run, `demo_app` and `demo_layer`: a level meter that rises and falls in the top-right corner."},
            {"code": "overlayDemo"},
          ] },
          { id: "vulkan-layer", title: "Installing the Vulkan layer", blocks: [
            {"p": "The Vulkan loader finds implicit layers through JSON manifests. For one user, write the manifest to `$XDG_DATA_HOME/vulkan/implicit_layer.d/` (by default `~/.local/share/vulkan/implicit_layer.d/`); a system package can use `/usr/share/vulkan/implicit_layer.d/`. Every Vulkan program started afterwards loads the layer."},
            {"code": "overlayManifest"},
            {"list": ["`name` is yours. It must start with `VK_LAYER_` and be unique on the system.", "`library_path` must be absolute. Point it at a copy of the library that stays put, because running games keep the library mapped: updating or removing your application must never pull the file away from them.", "`functions.vkNegotiateLoaderLayerInterfaceVersion` must be exactly `ingame_overlay_vkNegotiateLoaderLayerInterfaceVersion`.", "`disable_environment` lets a user switch the overlay off for one game, for example as a Steam launch option: `MYAPP_OVERLAY_DISABLE=1 %command%`.", "Remove the manifest when the user turns the overlay off altogether. Then no game loads the layer at all.", "To check that a game picked it up, `VK_LOADER_DEBUG=layer` lists the loaded layers and `MYAPP_OVERLAY_DEBUG=1` prints the layer's own diagnostics to the game's stderr. They contain sizes and counts, never your content."]},
          ] },
          { id: "opengl", title: "OpenGL games", blocks: [
            {"p": "OpenGL games don't load Vulkan layers. Start them with the library preloaded, for example as a Steam launch option: `LD_PRELOAD=\"$LD_PRELOAD:/usr/lib/myapp/libmyapp_overlay_layer.so\" %command%`."},
            {"p": "Programs that look up the swap function with `dlsym` on their own library handle are not reached. Only one library built on this crate can hook OpenGL in a process, the first one preloaded wins. Vulkan layers of several applications work side by side."},
          ] },
          { id: "behaviour", title: "Behaviour you can rely on", blocks: [
            {"terms": [["Input passthrough", "The layer only draws. It never reads, grabs, filters or delays keyboard, mouse or controller input and never changes the game's window or cursor."], ["Crash-safe fallback", "If your application isn't running, quits, crashes or hangs, the game side draws nothing: a closed connection ends the session at once, a missing heartbeat after 3 seconds. It retries every 2 seconds."], ["Panics stay inside", "Every entry point catches panics, your renderer runs inside `catch_unwind`, and the game's own present or swap call always goes through, also when drawing fails."], ["Never blocks the game", "The render thread takes the finished image with `try_lock` and keeps the previous one if it is busy."], ["Same user only", "The endpoint is an abstract Unix socket (`@<id>-<uid>`), reachable from the Steam Linux Runtime and Flatpak. Both sides check the peer's uid with `SO_PEERCRED` and refuse other users."], ["Bounded input", "Every frame is at most 64 KiB. Every length is checked, and anything malformed closes the connection."]]},
          ] },
          { id: "anti-cheat", title: "Anti-cheat", blocks: [
            {"p": "Read `ANTI-CHEAT.md` in the repository before you ship. The layer is code inside the game process, the same technique as the Steam overlay or MangoHud, and some anti-cheat systems refuse or punish that. Keep the overlay off by default for games known to object, and tell users plainly."},
          ] },
          { id: "platforms", title: "Platforms", blocks: [
            {"table": {"head": ["Platform", "What works"], "rows": [["Linux", "Everything: server, client and layer"], ["Windows", "The protocol, the client and the named-pipe endpoint build, for a future graphics hook. No server, no layer."], ["macOS and others", "The protocol builds; the client reports `Unsupported`."]]}},
          ] },
        ],
      },
      protocol: {
        title: "mumble-client-protocol",
        menu: "The Mumble protocol for Rust",
        description: "mumble-client-protocol is the client side of the Mumble protocol for Rust: TLS control channel, server state, encrypted UDP voice and server queries.",
        lead: "The client side of the Mumble protocol for Rust. It covers the TLS control channel, every protobuf message, the server state and the encrypted voice transport over UDP. Mumcord's whole connection to the server runs on it, and you can build your own clients and bots with it too.",
        status: "Version 0.3. The interface may still change before 1.0, and changes are listed in the changelog.",
        highlights: [
          { title: "Control channel", body: "TLS with an optional client certificate, login and every protobuf message. Commands go through a `Handle`, everything from the server arrives as an `Event`. Whether you trust a certificate is your call. Since 0.5.0 the connection uses the post-quantum key exchange X25519MLKEM768 when the server supports it (OpenSSL 3.5 or newer)." },
          { title: "Server state", body: "Channel tree, users and server settings stay up to date on their own." },
          { title: "Commands", body: "Text messages, joining and managing channels, whisper and shout, channel listening, ACLs, kick and ban, the ban list, registered users, permissions and plugin data." },
          { title: "Voice over UDP", body: "Encrypted with OCB2-AES128, in the legacy and the protobuf packet format. When UDP is blocked, voice goes through the TCP tunnel and returns as soon as UDP works again." },
          { title: "Server query", body: "Version, user count and limit by UDP ping, without connecting. It does no networking of its own, you send the datagram yourself." },
          { title: "Rate limits built in", body: "Messages the server limits go out in a burst, then from a queue. `Handle::disconnect` sends everything first." },
        ],
        sections: [
          {
            id: "installation",
            title: "Installation",
            blocks: [
              { code: "protocolInstall", note: "The library needs tokio. TLS runs on rustls with aws-lc-rs, no OpenSSL. Since 0.5.0 that takes a C compiler to build, and CMake on some targets. The protobuf files build without an installed protoc." },
            ],
          },
          {
            id: "quick-start",
            title: "Quick start",
            blocks: [
              { p: "Connect and read text messages:" },
              { code: "protocolConnect" },
              { p: "The `text_bot` example answers `!ping`:" },
              { code: "protocolBot" },
              { p: "Text, names and comments from the server are untrusted. Sanitise them before you show them as HTML." },
            ],
          },
          {
            id: "compatibility",
            title: "Compatibility",
            blocks: [
              { p: "The library talks to standard, unmodified Mumble servers and is tested live against Mumble 1.5, 1.4 and 1.3. Features that need a newer server, such as channel listening or plugin data, are refused with an error on older ones. Since 0.2 it also handles what the Mumble 1.6 protocol added. That's the refusal from a server that isn't taking new connections, separate ban fields for certificate and address, and the rolling packet statistics. Since 0.3 it receives the menu entries a server defines (context actions) and triggers them. Since 0.4 it marks voice as real-time traffic (DSCP EF), as the original Mumble client does, so routers and Wi-Fi send it ahead of large downloads." },
            ],
          },
          {
            id: "not-included",
            title: "Not included",
            blocks: [
              { list: ["Audio capture and playback, the Opus codec, jitter buffer and mixing: the transport carries encoded Opus frames.", "User interface", "Server code"] },
              { p: "Mumcord does those itself, on top of the library." },
            ],
          },
          {
            id: "api",
            title: "The main types",
            blocks: [
              {
                terms: [
                  ["connect", "Connects and logs in; returns a `Connection` with `events` and a `Handle`"],
                  ["ConnectConfig", "Host, port, name, password, access tokens, identity, certificate check and login timeout"],
                  ["Handle", "Commands to the server, plus `flush`, `disconnect` and `closed`"],
                  ["Event", "Everything the server sends, such as `TextMessage` or `Disconnected`"],
                  ["ServerState", "Channels, users and server info, always current"],
                  ["voice::VoiceTransport", "Sends and receives voice over UDP or the TCP tunnel, with statistics"],
                  ["query", "`encode_query` and `decode_answer` for the server ping"],
                  ["CertVerifier, cert_hash", "Check and pin certificates"],
                  ["PacketTap", "Watch packets, for example for a packet inspector"],
                ],
              },
              { p: "The full reference with every type is on docs.rs." },
            ],
          },
          {
            id: "tests",
            title: "Tests against real servers",
            blocks: [
              { p: "The repository ships Mumble servers 1.3, 1.4 and 1.5 in Docker (`testenv/`). Run the live tests like this:" },
              { code: "protocolTests" },
            ],
          },
        ],
      },
    },
  },
};

/** Other languages use the English page, which their routes point to. */
// A translation replaces texts by key and position. A list of another length than the English one is
// ignored (the page would lose or invent a line), and code blocks always keep their English id.
const mergeText = <T,>(base: T, tr: unknown, key = ""): T => {
  if (tr === undefined || tr === null || key === "code" || key === "id") return base;
  if (Array.isArray(base)) {
    if (!Array.isArray(tr) || tr.length !== base.length) return base;
    return base.map((b, i) => mergeText(b, tr[i])) as T;
  }
  if (typeof base !== "object" || base === null) return (typeof tr === typeof base && tr !== "" ? tr : base) as T;
  if (typeof tr !== "object" || Array.isArray(tr)) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const k of Object.keys(out)) out[k] = mergeText(out[k], (tr as Record<string, unknown>)[k], k);
  return out as T;
};

const merged = new Map<string, LibsPage>();
export const libText = (lang: string): LibsPage => {
  if (lang === "de" || lang === "en") return libsPage[lang];
  const tr = (bundles as Record<string, { libs?: unknown } | undefined>)[lang]?.libs;
  if (!tr) return libsPage.en;
  if (!merged.has(lang)) {
    const page = mergeText(libsPage.en, tr);
    // The crate names are the titles: they stay as they are.
    for (const id of LIB_IDS) page.pages[id] = { ...page.pages[id], title: libsPage.en.pages[id].title };
    merged.set(lang, page);
  }
  return merged.get(lang)!;
};
