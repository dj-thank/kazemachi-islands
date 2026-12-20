# 風待ち群島　空に咲く夜　｜　Kazemachi Islands

**[ブラウザで遊ぶ](https://kazemachi-islands.aicatchup.chatgpt.site/)**　·　**[ホタルの手紙を預かる](https://kazemachi-islands.aicatchup.chatgpt.site/?visit=radio&town=023&lang=ja)**　·　**[Play in English](https://kazemachi-islands.aicatchup.chatgpt.site/?visit=radio&town=023&lang=en)**　·　[オフライン版と3D素材](https://github.com/dj-thank/kazemachi-islands/releases/latest)

![雲海に浮かぶ大環港。画面右手に空の線路、中央に金色の風車と花火。](docs/islands.jpg)

午前5時5分。星降りの花市場で、ホタルは世界一小さな夜を買った。市場が朝の色に染まる前に、あの子に届けたい。

改札の脇で、金色のオルゴールが回っている。曲を聴き、宛名を確かめ、次の列車に乗ろう。窓の向こうに小さく見える水灯台が、手紙の行き先だ。

| 023　星降りの花市場 | そらいろ線　020 行き |
| :--- | :--- |
| ![音の郵便局で、ホタルと手回し映写機の向かいに座る](docs/hotaru.jpg) | ![車内から見える夕空と複線のカーブ](docs/over-the-sea.jpg) |

## はじめの一通

1. [023 の切符](https://kazemachi-islands.aicatchup.chatgpt.site/?visit=radio&town=023&lang=ja)を開き、「旅を始める」を押します。通常のタイトル画面からは「音の郵便局」へ。
2. ホタルの話を聞き、「手紙を預かる」。宛名を聞いたら「列車で届ける」で車内へ。「届けに行く」で返事を直接聞くこともできます。
3. 返事が終わると消印が残ります。「町を探す」で番号、町名、曲名、人の名前から次の一通を探せます。「この町の駅へ」で、今聞いている曲の場所に降りられます。

五百の町と大環港。駅ごとに異なる **501曲、501台のからくり、501通の手紙と返事** を作りました。音の郵便局で声を聴けるのは、住民台帳のうち **1,000人**。消印と設定は同じブラウザに保存されます。別の端末やオフライン版に自動で引き継がれる仕組みはありません。

| 駅のプランターの上を探そう | 模型を、自分の町へ |
| :--- | :--- |
| ![町番号と曲名が刻まれた駅のオルゴール](docs/platform.jpg) | ![からくり図録の星降りの天文台。望遠鏡の周りを星がめぐる](docs/music-boxes.jpg) |

## 操作

| 場所 | キー | できること |
| --- | --- | --- |
| 街路 | WASD、マウス、Shift、Space | 歩く、見回す、走る、跳ぶ |
| 街路 | E、F、X、8 | 近くのものに触れる、飛ぶ、花火、音の郵便局 |
| 音の郵便局 | E または Enter、A / D、/ | 手紙を進める、前後の町、検索 |
| 音の郵便局 | I、Space、M、8 | 模型に寄る、一時停止、消音、街へ戻る |

タッチ端末では画面のボタンを使います。WebGL 2 対応の新しいブラウザを推奨します。音声は最初の操作後に再生されます。音楽と日本語の演技を収録し、日英の字幕を用意しています。

## 持ち帰る

[リリース](https://github.com/dj-thank/kazemachi-islands/releases/latest)から用途に合う ZIP を選び、先に展開してください。

- **Kazemachi-Islands-Offline-v7.zip**　`Kazemachi-Islands.html` 一枚で、ゲームと収録済みの音をオフラインで楽しめます。読み込み時にメモリを使うため、PC向けです。
- **Kazemachi-Islands-Clockworks-v7.zip**　`index.html` を開くと、日英の[からくり図録](museum/README.md)へ。`models/` に、アニメーション付きの glTF 2.0 形式の模型が入っています。各8秒。連続で動かす場合は [Three.jsのソース](atelier/town-boxes.mjs) からも使えます。

## 作る

Node.js 22 以上を使用します。音源はリポジトリに入っています。通常のプレイには音声モデル、外部サービスのキー、GPU用の開発環境は不要です。

```sh
npm ci
npm run build
npm run check
npm run serve
```

ターミナルに表示された URL を開きます。開発時の軽量 HTML は `audio/` の音を必要なときに読み込みます。ファイルを直接開く場合は `npm run offline` を使ってください。

- [開発ガイド](DEVELOPMENT.md)　自分の一通を作る、音を差し替える、ローカルCPUで台詞を読む
- [手紙と曲の台帳](atelier/post.json)　町の時刻、差出人、宛先、日英の台詞、曲の指定
- [素材の利用条件](ASSETS.md)　コードは [MIT](LICENSE)、作者が権利を持つオリジナル素材は [CC0 1.0](THIRD_PARTY/CC0-1.0.txt)。ライブラリと音声モデルにはそれぞれの条件があります。

## English

**At 5:05 a.m., Hotaru buys the smallest night in the world.** Someone is still at work when dawn arrives. Can you bring a little darkness to the water lantern before the sun comes up?

[Start in the flower market](https://kazemachi-islands.aicatchup.chatgpt.site/?visit=radio&town=023&lang=en) and press the start button. Take the letter, listen to the address, then board the sky train to hear Moto's reply. Walk, fly and ride between the central port and 500 towns. Each stop has its own score, mechanical music box and exchange of letters. Listen to 1,000 fictional voices in Japanese with English captions.

In town, use **WASD** to walk, **E** to interact, **F** to fly and **8** for Sound Post. Inside Sound Post, press **/** to search, **E** to deliver, **I** for a closer look, and **8** to walk again. Progress stays in this browser.

[Download the offline game or the 501 animated models](https://github.com/dj-thank/kazemachi-islands/releases/latest). Unzip first. For development, use Node 22+ and the four commands above. [Code license](LICENSE) · [Asset terms and credits](ASSETS.md).
