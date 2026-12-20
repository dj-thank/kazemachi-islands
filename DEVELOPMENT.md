# 風待ち群島の作り方

## 最初に動かす

Node.js 22 以上。新しいフォルダーで次を実行します。

```sh
npm ci
npm run build
npm run check
npm run serve
```

表示された URL を開きます。通常は `http://127.0.0.1:4173/` です。ポートが埋まっている場合は `npm run serve -- --auto` を使用してください。終了は Ctrl+C。テストする町を指定するには、末尾に `?visit=radio&town=023&lang=ja` を付け、画面の開始ボタンを押します。英語は `lang=en` です。

| 作業 | コマンド | 出力 |
| --- | --- | --- |
| 軽量のウェブ版を作る | `npm run build` | `dist/風待ち群島_空に咲く夜.html` |
| 全録音を一枚に収める | ビルド後に `npm run offline` | `dist/Kazemachi-Islands.html` |
| 軽量版と単体版を照合する | `npm run check -- --offline` | 音源の全件照合と HTML の SHA-256 |
| 図録だけを作る | `npm run museum` | `dist/museum/index.html` |
| 501台を出力する | `npm run models` | `dist/museum/models/` と `models.json` |
| 模型の保存機能を付ける | 模型の出力後に `npm run museum -- --models dist/museum/models` | `dist/museum/index.html` |

軽量版を配信するには、出力 HTML を `index.html` として、その隣にリポジトリの `audio/` と `dist/THREE-LICENSE.txt` を置きます。録音に対してリダイレクトのない同一オリジンの GET を許可してください。個人の開発用サーバーを外部に公開する必要はありません。

## 一通をたどる

[台帳](atelier/post.json)の `letters[23]` がホタルの手紙です。添字は町番号で、`000` が大環港、`001` から `500` が町です。`n` が差出人、`friend` が受取人。二人の番号は [住民台帳](assets/roster.json) と共通です。`dest` は宛先の町、`at` と `then` はそれぞれのシーンを始める町の時刻で、単位は午前0時からの分数です。`by` と `to` は英語の表示名です。

| 録音 | 023 の例 | 内容 |
| --- | --- | --- |
| 曲 | `audio/s023.mp3` | 町で流れる曲。`music` が題名、`wave` が曲の表示用の振幅です。 |
| 差出人 | `audio/a023.mp3`・`audio/b023.mp3` | 出会いの一言と、暮らしの一言。 |
| 手紙 | `audio/c023.mp3` | ホタルからモトへ。 |
| 返事 | `audio/q023.mp3` | 020にいるモトの声。ファイル番号は差出地と同じです。 |
| 放送 | `audio/d000.mp3` から `d011.mp3` | 地域や訪問に合わせて選ばれる案内放送。 |

台詞は `[日本語, English]` の順です。話者を変える場合は、録音・台詞・住民番号をそろえます。録音を変更するときは自分で使える音源を選び、`seconds`、[録音のハッシュ](atelier/recordings.json)、曲の表示データを更新してください。`node scripts/check.mjs` で台帳と録音の対応、重複、翻訳の有無、ビルド対象の混入を検査します。リリース直後のバイト単位での再現は `npm run check -- --baseline` で確認できます。変更後は通常の検査を使ってください。

試遊では音の郵便局から023を探し、手紙の最後まで聞いて列車を選びます。020に到着するとモトの返事が流れ、配達記録は差出地の023に付きます。画面を再読み込みして「配達済み」で確かめられます。

## 3D と街路

- [町の造形](atelier/town-boxes.mjs) で `makeTownBox(23)` を作り、`root` を Three.js のシーンに追加します。毎フレーム `update(seconds)` に経過秒数を渡し、終了時に `dispose()` します。[GLB の書き出し](atelier/export-glb.mjs) は `node atelier/export-glb.mjs 23 24` のように町番号を指定できます。`models.json` には直近の出力対象が載ります。
- [音の郵便局](work/voyager/bloomnight/air-post.mjs) が手紙の進行、`air-sound.mjs` が曲と台詞、`air-stand.mjs` が卓上の配置、`air-kiosk.mjs` が駅の展示を担当します。`festival.mjs` から街路と行き来します。
- `work/footfall/studio/` に徒歩、線路、飛行、街の音。`work/voyager/walkin/` に住民と会話。`work/voyager/night/`、`work/bloom/`、`work/reef/` に体験ごとの立体表現があります。
- `assets/defines.json` と `assets/roster.json` は完成した音、画像、架空の人物と既存の口の動きのデータです。`work/voyager/bloomnight/build.mjs`、`connect.mjs`、`work/voyager/walkin/integrate.mjs` はモジュールを合成します。差し込み位置が変わるとビルドが止まるので、元のモジュールを変えたときは開始画面から通して試してください。

## 声の工房を追加する

Windows x64 の任意機能です。入力した日本語を、その PC の CPU で読み上げます。収録済みの声は、次のセットアップを行わなくても再生できます。

1. [音声モデルとライブラリの条件](ASSETS.md)を確認します。住民を選ぶ場合は FFmpeg を PATH に置くか、`KAZEMACHI_FFMPEG` に実行ファイルの絶対パスを指定します。
2. `npm run voice:setup` で [speech.cpp v0.18.0](https://github.com/nyosegawa/speech.cpp/releases/tag/v0.18.0) と [Irodori-TTS v4.1 Small MF GGUF](https://huggingface.co/sakasegawa/Irodori-TTS-v4.1-Small-MF-GGUF) を取得します。約1 GB の空き容量が必要です。保存先は `scripts/Kazemachi-Voice/` または環境変数 `KAZEMACHI_VOICE_ROOT` で指定したフォルダーです。既存の導入を照合するだけなら `npm run voice:setup -- --check` が使えます。
3. `npm run voice` で起動し、表示された URL を開きます。「音の郵便局」の「ひとこと」に短い日本語を入れてください。FFmpeg があれば、登場中の役の合成音声を参照して読みます。声色や読み方には揺れがあります。徒歩中に L を押して使う標準の6人は FFmpeg がなくても試せます。

ユーザーのマイクや音声ファイルの入力はありません。テキストは同じ PC 上のループバック宛てに送ります。合成は同時に1本、同じ台詞のキャッシュはメモリ内です。サーバーを閉じると消えます。ウェブ版と単体 HTML にこのサーバーやモデルを含めていません。

## 変更を共有するとき

`dist/`、`node_modules/`、音声モデル、端末ごとの設定、収録途中の素材は対象外です。ゲームのコードは [MIT](LICENSE)、オリジナル素材は [素材ガイド](ASSETS.md) を参照してください。
