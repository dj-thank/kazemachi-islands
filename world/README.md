# 風待ち群島　街と人の手帖

[**501地点から街を選ぶ**](towns.md)　·　[**人物と小道具の設定画を見る**](roles.md)　·　[**携帯人物帳を保存する**](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-People.html)　·　[配布物の一覧](../docs/ARCHIVE.md)

朝の五時五分。[星降りの花市場](people/023/README.md)で、温室の屋根を開けに行く灯坂ホタルと、夜通し植木鉢を直していた鈴庭アサヒが踊り場の鉢をのぞきます。二人が同じ場所にいるのは、ほんの十分ほどです。

[![街に暮らす十二人](../docs/cast-neighbors.webp)](people/023/README.md)

## ひとりを訪ねて、次の街へ

1. [灯坂ホタルの記録](people/023/01.json#L512-L613)で、以前の仕事、引っ越した理由、いまも手元にある葉書を読んでみてください。
2. [隣の鈴庭アサヒ](people/023/01.json#L410-L511)の勤務と、二人の習慣を見比べます。顔は[花市場の最初の一枚](people/023/01.webp)に並んでいます。
3. ホタルの友人は [020 夜明けの水灯台](people/020/README.md)にいる雲路モト。二人を結ぶ路線は S466。どちらの街で次の休みに会うのかも記録されています。

5万人は物語のために設定された架空の住民です。大環港と500の街に住所があり、一人ずつに近所の人と別の街の友人がいます。住民番号は **KZ-00001 から KZ-50000** まで。同じ名前の人がいるため、番号で照合してください。公開ゲームのプレイヤーや愛称、発言、セーブデータは含みません。

各街の写真は左上から住民番号順です。写真の下の表で番号を押すと、その人のJSONの行が開きます。携帯人物帳はファイルを端末に保存してからブラウザーで開いてください。名前や番号で人を探し、姿を回して眺めたり、写真や立体モデルを保存したりできます。

## 目的から選ぶ

|やりたいこと|入口|
|---|---|
|日常、興味、弱点、台詞、外見をまとめて読む|[台帳とペルソナのCSV・JSON](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Registry-and-Personas.zip)|
|暮らしと人間関係を調べる|[人物帳・近所の散歩・SQLite・写真原版](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Residents-and-Neighbours.zip)|
|トワやミナの来歴と動き、造形を知る|[六つの姿と演技の手帖](roles.md) · [配役データ](cast.json)|
|キャラクターや道具を3Dソフトで使う|[210点のGLBと設定画](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-3D-People-and-Props.zip) · [型番とハッシュ](models.json)|
|街ごとの手回しオルゴールを使う|[501点のGLBと図録](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Islands-Clockworks-v8.1.zip)|
|物語や一日の行き先を探す|[街の風習](towns.json) · [684路線](routes.json) · [8,337組の寄合](gatherings.json) · [相談と返事](dilemmas.json)|
|暮らしの道具を探す|[職業](occupations.json) · [職人の手元](workshop.json) · [食卓と引っ越しの品](kitchen.json) · [窓飾り](windows.json)|

![花の荷車、夜咲きの花、十二枚の花車](../docs/cast-objects.webp)

## 自分で住民のGLBを作る

Node.js 22.13 以降で、リポジトリのルートから実行します。最初のコマンドは台帳だけを読みます。3Dの書き出しには Three.js を使います。

```sh
node scripts/resident.mjs KZ-03266
npm ci
node scripts/resident.mjs KZ-03266 --glb
```

生成先は `dist/residents/KZ-03266.glb` です。既存ファイルは上書きしません。モデルのノードに住民番号、アニメーションに `Greeting`、表情に `Blink` と `Speak` が入ります。[生成モジュール](performers.mjs)と[書き出し処理](../scripts/resident.mjs)も利用できます。実際に用意してある人物・小道具のGLBは31点で、街の12人、16役、3つの小道具です。5万人の街の住民は番号から必要な人を書き出せます。

## データを読むとき

- [towns.json](towns.json) の `first` と `last` は街の最初と最後の住民番号です。`id` が街番号で、0 は大環港です。
- 各街の `01.json` から順に最大64人ずつ収録しています。`profile` は原台帳の52項目です。`neighbour` と `friend` は相手の番号です。10万件は双方から見た関係をそれぞれ1件と数えています。
- `portrait` の列と行は同じフォルダーのWebPの左上から1で数えます。`profile` 内の「写真帳のシート」は人物帳一式の `KazemachiCast/Atlas/` にある原版を指します。
- `models` のパスは210点の3D素材ZIPに対応します。`character` が `null` の場合は番号から生成してください。街の `clockwork` はオルゴールのZIPにあります。
- 人物の背景や配役には、物語の場面と演技のために用意した案の両方があります。設定の扱いは[人物と小道具](roles.md)に記載しています。
- 変更後の検査には `npm run check:residents` を使えます。住民、街、写真、相互関係、リンク、3Dモデルとの対応を調べ、30種類の体型の書き出しも試します。

## In English

[Browse all 501 places](towns.md) or [download the portable character book](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-People.html). Open the saved HTML locally. The archive contains 50,000 fictional residents. Each resident has a portrait, a 52-field profile, two relationships and a 3D appearance. The profiles are in Japanese with English translations for work greetings. Follow the ID links below each portrait sheet. Run the commands above to generate an animated GLB for any resident. The game and character book do not need this command to run.

[ゲームに戻る](../README.md) · [利用条件とクレジット](../ASSETS.md) · [配布物の一覧](../docs/ARCHIVE.md)
