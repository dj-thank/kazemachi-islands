# 風待ち群島の作り方

## 最初に動かす

Node.js 22.13 以上。新しいフォルダーで次を実行します。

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
| 出発案内を更新する | `npm run departures` | `dist/Departures.html` と `dist/START-HERE.txt`。`npm run offline` からも作成 |
| 写真付きの旅の入口を作る | 単体版とサーバー版の作成後に `npm run desk` | `dist/Welcome.html`。同じフォルダーのゲームや案内にリンクします |
| 共有サーバーを持ち運ぶ | `npm run portable` | `dist/portable/` にサーバー、録音、利用案内を収録 |
| 軽量版と単体版を照合する | `npm run check -- --offline` | 音源の全件照合と HTML の SHA-256 |
| 図録だけを作る | `npm run museum` | `dist/museum/index.html` |
| アバターの見本を作る | `npm run fumi` または `npm run kohaku` | `dist/Fumi.glb` と `dist/Kohaku.vrm`。通常ビルドも両方を生成 |
| 共有機能を試す | `npm test`、`npm run test:crowd` | [手順と仕組み](MULTIPLAYER.md) |
| Worker と静的ファイルをまとめる | `npm run edge` | `dist/edge/` |
| 501台を出力する | `npm run models` | `dist/museum/models/` と `models.json` |
| 模型の保存機能を付ける | 模型の出力後に `npm run museum -- --models dist/museum/models` | `dist/museum/index.html` |

ひとり用の軽量版を配信するには、出力 HTML を `index.html` として、その隣にリポジトリの `audio/` と `dist/THREE-LICENSE.txt` を置きます。録音に対してリダイレクトのない同一オリジンの GET を許可してください。この配置では一人で遊べます。合図、人数、共同の灯りには [共有サーバー](MULTIPLAYER.md) も必要です。単体 HTML はネットワークを使いません。

## 街と上空をつなぐ

地上の歩行位置と上空のカメラ位置は座標系が違います。`tide/air-traffic.mjs` は現在の空域のローカル座標へ変換し、街の境界では候補が370ミリ秒続いたときに切り替えます。航路の表示を滑らかにするときも、セーブと通信には翼の見た目の位置を使いません。`tide/sky-compass.mjs` は同じ切符の人だけを案内し、`tide/lantern-walk.mjs` が遠隔用の軽いモデルを描画します。

混んだ街で表示する人が入れ替わるたびに、服や手足を一から組み直すと描画が途切れます。`wardrobe/avatars.mjs` の `crowdWardrobe` は5種類の原型を作り、服の生地に当たる頂点だけを染めます。関節、表情の色、位置、動作の時刻は各自のものです。使い終えた軽量モデルは最大16体だけ再利用し、新しい旅人の移動や合図を適用する前に姿勢を戻します。自分で取り込んだファイルはこの処理を通りません。

`tests/company.mjs` は5種類を各5色で組み直し、原型から作った場合と頂点、法線、色、関節を照合します。服を増やす場合は、目の白い点や飾りに服の色が移らないか、二人の足並みが常に同じにならないかも確認してください。

近くの同時参加者を増やすときは `tide/protocol.mjs` の上限、`harbour/lanterns.mjs` の送信量、`harbour/service.mjs` の取得件数、端末の描画時間を合わせて確認します。`npm run test:entry` は `npm run portable` で作った配信ファイルをローカルで取り寄せて照合します。[人数と試験条件](docs/LOAD-TESTS.md)も参照してください。

## 新しい街の催しを作る

`work/voyager/bloomnight/almanac/core.mjs` は街、時刻、天候、遊びと答えの共通定義です。六つの時間帯の境目で新しい催しに替わります。`almanac/visit.mjs` で操作と結果を表示し、`harbour/service.mjs` で完了内容を照合します。ゲームを増やすときは `GAME_IDS` の既存の番号を保ち、末尾に足します。旅券のしるしがその番号を使います。

`tide/voyage.mjs` で星鯨号の航路を決め、`tide/sky-post.mjs` と `tide/starwhale.mjs` で街の上に描画します。`tide/post-road.mjs` は両側の入口から三枚ずつ封筒を置き、歩行用の地面を周囲八点で確かめます。`tide/relay.mjs` は地続きの隣町から毎日の渡り便を選びます。`wardrobe/validate.mjs` はモデルを読む前の検査です。

`?visit=whale&lang=ja` と `?visit=wardrobe&lang=en` で寄港地と衣装室に直接案内できます。動作確認には通常のウインドウと別プロファイルの二つで同じ街を開き、片方で踊り、もう片方で応えてください。

## コハクの服を仕立てる

[測候士の設計図](atelier/kohaku.mjs) は21個の関節と、頂点に着色した一体のスキンを持つモデルを生成します。正面は +Z、身長はメートル単位です。[衣装室](work/voyager/bloomnight/wardrobe/coat.mjs) は見本だけを対象に上着、袖、濃い縁の色を変え、選んだ色を頂点に書き込んだコピーをダウンロードします。元の見本と、プレイヤーが読み込んだモデルには書き込みません。

`npm test` で試着と書き出しの色、歩行中の靴底、手を上げたときの顔との距離を照合します。別の読み込み実装でも確認する場合は `npm ci --prefix tests/vrm --ignore-scripts` のあとに `npm run test:vrm` を実行してください。Khronos の glTF 検査に加えて three-vrm が VRM 1.0 の必須関節を読めることを確認します。検査用のパッケージはゲームに含みません。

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
