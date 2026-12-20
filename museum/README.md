# 風待ち群島　からくり図録

**ZIP を展開して `index.html` を開きます。** 最初の一台は、星降りの天文台。上を巡る五つの星を眺めたら、模型を回して二つの覗き穴を探してみてください。町の番号は `000` から `500` まで。`023` は手回し映写機のある花市場、`467` は雨宿りの手紙が届いた果樹園、`500` は帰る人のために椅子を一脚増やす灯台です。

- `EN` で英語に、`日本語` で日本語に切り替えます。虫眼鏡か `/` キーで、町名、町の番号、物語の言葉、仕事、お気に入りから探せます。左右の矢印で隣の町へ移ります。
- ドラッグで回転、ホイールか二本指で拡大縮小。拡大中は Shift を押しながら上下にドラッグして見たい高さへ。キー操作は `A D` で回転、`W S` で傾き、`+ −` で倍率を調整します。`R` で元の位置、`Space` で一時停止、`F` で模型だけの表示に切り替えます。
- 町の位置は `index.html#024`、英語を指定するなら `index.html?lang=en#024` です。お気に入りと言語、軽量表示の設定はブラウザにのみ保存されます。保存できない環境では現在のウィンドウでだけ有効です。
- 音声のない造形展示です。WebGL 2 のあるブラウザでは実際の立体模型が動きます。立体表示ができない場合は、同じ模型から作った写真を表示します。端末で動きを減らす設定が有効なら一時停止で始まります。負荷を抑えるには、右上の「？」で軽量表示を選んでください。

## 模型を使う

`index.html` の隣に `models` フォルダーを置くと、選択中の模型を「3Dモデルを保存」から取得できます。ブラウザの設定によってはフォルダー内のファイルを直接開いてください。展示だけなら HTML 一枚で動きます。

```text
index.html
models/
  town-000.glb
  …
  town-500.glb
```

GLB は glTF 2.0 の編集可能な模型で、部品の動きと色が付いています。8秒の動作見本は終端と始端をつないでいません。連続再生には `atelier/town-boxes.mjs` の `makeTownBox(id)` と `update(seconds)` を使えます。

## ソースから作る

リポジトリのルートで Node.js 22 以上を使います。

```sh
npm ci
npm run models
node museum/build.mjs --models dist/museum/models
```

出力は `dist/museum/index.html`。ビルド時の依存はリポジトリの Three.js 0.180.0 と esbuild 0.25.11 です。必要なモジュールと三次元描画用のコード、写真、物語をまとめます。出力した HTML は外部通信やサーバーを使いません。

- `node museum/build.mjs --out dist/museum --models dist/museum/models` で、既存の模型501点のファイル名、GLB の識別子、バージョン、ファイル長も確認します。模型は別途配置してください。
- 正本は `atelier/town-boxes.mjs` と `atelier/town-data.mjs`。英語の町名は `work/voyager/bloomnight/postmarks.mjs`、物語の英訳は `museum/stories.en.txt`、各機構の見どころは `museum/notes.mjs` にあります。
- 模型を改造したときは `node museum/build.mjs --camera` で撮影用の `dist/museum/plates.html` を作ります。WebGL 2 と WebP 出力を使えるブラウザで開き、`Make plates` を押してください。生成した `plates.json` を `museum/plates.json` に置き、通常のビルドをもう一度実行します。描画結果は GPU やブラウザでわずかに変わります。

## Kazemachi Islands · Mechanical Atlas

**Extract the archive and open `index.html`.** Look for five stars circling the telescope at Starfall Observatory. Turn the model to find its two peepholes. The little projector at `023`, the rain shelter at `467` and the extra chair at `500` are a few more places to begin.

Press `EN` to read all 501 town stories and workshop notes in English. Use `/` to search by town number, word, craft or favorite. Use the arrow keys to change towns. Open `index.html?lang=en#467` to start at Surfside Orchard. Favorites, language and graphics settings stay in your browser when local storage is available.

Drag to turn, pinch or scroll to zoom, and drag with Shift to adjust the height when zoomed in. The keyboard controls are `A D` to turn, `W S` to tilt, `+ −` to zoom, `R` to reset, `Space` to pause and `F` to focus. The question mark opens the guide and lighter graphics option. This silent exhibition starts paused if you prefer reduced motion. It shows a model photograph when WebGL 2 is unavailable.

The standalone HTML works offline. To download the selected glTF 2.0 model, keep the separate `models` folder beside it as shown above. Some browsers require opening the file directly. Each GLB includes an eight-second motion study. Use `makeTownBox(id)` and `update(seconds)` in `atelier/town-boxes.mjs` for continuous movement.

To rebuild from the repository root with Node.js 22 or later, run `npm ci` followed by `node museum/build.mjs`. The output is `dist/museum/index.html`. The optional `--models PATH` validates 501 existing GLB files without copying them. After changing geometry, run `node museum/build.mjs --camera`, open `dist/museum/plates.html` in a browser that supports WebGL 2 and WebP export, then click `Make plates`. Save the generated file as `museum/plates.json` and rebuild the atlas.

## ライセンス / Licenses

図録のプログラムは MIT。オリジナルの模型、町のデータ、写真、物語とその英訳、見どころの文章は CC0 1.0 です。組み込んだ Three.js のライセンスは「？」から開けます。

Atlas code is MIT licensed. Original models, town data, photographs, stories, translations and exhibit captions are released under CC0 1.0. The guide contains the license for the embedded copy of Three.js.

