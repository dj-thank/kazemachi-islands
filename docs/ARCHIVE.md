# 風待ち群島　ダウンロード案内

[街と人の手帖](../world/README.md)　·　[501地点の写真と住民](../world/towns.md)　·　[ブラウザーで遊ぶ](https://kazemachi-islands.aicatchup.chatgpt.site/streets/?lang=ja)　·　[GitHub Releases](https://github.com/dj-thank/kazemachi-islands/releases/tag/v8.1.0)

## 人物、街、立体を持ち帰る

|ファイル|内容|開き方|
|---|---|---|
|[携帯人物帳](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-People.html) · 10 MB|5万人を探せる一枚のHTML。人物の3D表示、写真、GLBの保存|端末に保存してブラウザーで開く|
|[住民台帳とペルソナ](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Registry-and-Personas.zip) · 21 MB|5,000人ずつ10冊、各52項目。街、路線、寄合、相談、配役|CSVはUTF-8。例として KZ-03266 は1冊目|
|[人物と暮らし一式](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Residents-and-Neighbours.zip) · 571 MB|人物帳、交流できる散歩、196枚の写真原版、SQLite 4本、設定画、3D、音声|展開して `START-HERE.md` または `KazemachiCast/風待ち群島_人物と暮らし.html` を開く|
|[人物と道具の3D素材](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-3D-People-and-Props.zip) · 30 MB|GLB 210点。人物と小道具31、仕事道具76、窓飾り51、食卓と引っ越しの品52。設定画とモジュールも収録|[モデル目録](../world/models.json)の名前で選ぶ|
|[街のオルゴール](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Islands-Clockworks-v8.1.zip) · 49 MB|各街のからくり模型501点。アニメーション付きGLBと日英の図録|展開して `index.html` を開く|
|[フミ](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Fumi.glb) · [コハク](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kohaku.vrm)|郵便鳥のGLB、測候士のVRM|ゲームの衣装室で読み込む|

同じ資料を複数の形式で用意しています。全部をダウンロードする必要はありません。住民番号で好きな人を立体にする方法は[書き出し手順](../world/README.md)にあります。

[![町を訪れる人たち](cast-players.webp)](../world/roles.md)

## ゲームとサーバー

|ファイル|使い方|
|---|---|
|[街から選ぶ一人用](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Islands-Streets-v8.1.zip) · 278 MB|展開して `index.html` を開きます。音は `media/` から使うときに読み込みます。|
|[一枚で遊べる一人用](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Islands-Offline-v8.1.zip) · 271 MB|展開して `Kazemachi-Islands.html` を開きます。曲と台詞を内蔵したPC向けです。|
|[共有サーバー](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Islands-Server-v8.1.zip) · 278 MB|Node.js 22.13 以上で `node server.mjs`。Windowsでは `Start-Windows.cmd` でも起動できます。|
|[Web配信用](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Islands-Web-v8.1.zip) · 258 MB|圧縮したブラウザー用素材、汎用Worker、D1用のマイグレーション3本。自分の環境で設定するための `START-HERE.md` を収録。|
|[開発用ソース一式](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Islands-Source-v8.1.zip)|ゲーム、5万人の台帳と顔写真一覧、3D生成コード、2,517件の録音、開発文書、テスト。[開発案内](../DEVELOPMENT.md)も参照してください。|

公開中のゲームとこの配布版は、それぞれ独立したバージョン番号を使っています。利用者のデータ、公開サーバーのデータベース、認証情報、外部モデルの重み、個人試聴用の録音は含みません。ローカルで行った通信試験の条件は[試験記録](LOAD-TESTS.md)にあります。

## ダウンロードの照合

[SHA256SUMS.txt](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/SHA256SUMS.txt) と [ファイル名・サイズ・ハッシュの一覧](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/manifest.json) を使えます。たとえば Windows では次の結果の Hash 欄を照合します。

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\Kazemachi-Registry-and-Personas.zip
```

## Download guide

[Portable character book](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-People.html) · [CSV and personas](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-Registry-and-Personas.zip) · [3D characters and props](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kazemachi-3D-People-and-Props.zip) · [Game and server](https://github.com/dj-thank/kazemachi-islands/releases/tag/v8.1.0)

Save the HTML and open it locally. Extract a ZIP in full before opening it. The portable server uses Node.js 22.13 or newer. The web bundle needs its own database configuration. Download sizes are rounded in decimal MB.

[素材の利用とクレジット / Credits](../ASSETS.md) · [MIT](../LICENSE) · [CC0](../THIRD_PARTY/CC0-1.0.txt)
