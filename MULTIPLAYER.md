# 風の旅券　｜　Shared Sky

[寄港中の星鯨号を探す](https://kazemachi-islands.aicatchup.chatgpt.site/?visit=whale&lang=ja)　·　[衣装室から始める](https://kazemachi-islands.aicatchup.chatgpt.site/?visit=wardrobe&lang=ja)　·　[English](#english)

## 同じ街で出会う

「自分で歩く」で街へ。左下の時計か **9** で風の旅券が開きます。タッチ端末では時計が上にあります。

1. 「いま」の「街のリンク」を友達に渡すと、同じ場所を開けます。「街を探す」では「旅人がいる」で、現在誰かがいる街に絞れます。表示は通信の間隔だけ遅れることがあります。
2. 旅人の目印は水色の星です。距離を示すボタンを押すと相手のほうを向き、近くなら手を振ります。**Shift + G** でも振れます。踊ってくれたら「一緒に踊る」。近くで互いに応えると、二人の間に光が渡ります。
3. 「船に会いに行く」を押すと、空の郵便船がいる街に移ります。鯨のボタンから、一人一灯を送れます。灯りが増えると船の窓や星の帯が明るくなります。寄港は6分間。航路は大環港と500の街を一巡します。

![星降りの花市場で、通りの手紙を追って歩く郵便鳥](docs/journey.jpg)

## 待ち合わせ切符と空の旅

切符は「いま」→「待ち合わせ」→「発券してリンクをコピー」で作れます。リンクを渡すときは信頼する相手を選んでください。受け取った人が「切符を使う」を押すと、参加者のいる街と各街の人数が、同じ切符で参加中の全員に表示されます。参加を見送っても街へは入れます。場所だけを渡したいときは「街のリンク」を使います。

- 街の中では最大16人の表示枠を、同じ切符の人から優先して使います。金色の星を探すか、距離のボタンを押してみてください。
- ほかの街にいる仲間は「いま」の切符か「街を探す」→「仲間」で見つかります。地図の星を選び、「仲間と合流」でその街の着地点へ向かいます。
- **F** で自由飛行。**W** で前進、**Space** で上昇、**Q** で下降します。上空の行き先をそれぞれ選べば、同じ航路で飛べます。金色のボタンを押すと同じ空域にいる仲間の方を向きます。近くで並んで飛ぶと「折り鳥を放つ」が現れ、仲間の空にも紙の鳥が舞います。
- 発券から30分で終了。「抜ける」やひとり旅への切替でも終了できます。新しい人にリンクを転送すると、その人も有効期限まで参加できます。切符は発券したタブを閉じても期限内は有効です。

| 仲間のいる街を選ぶ | 上空で並んで次の街へ |
| --- | --- |
| ![街を探す画面の金色の星と合流ボタン](docs/together.jpg) | ![同じ切符で星降りの花市場から飛ぶ](docs/skyway.jpg) |

## 自分の姿で歩く

「アバター」で基本の姿と色を選びます。「郵便鳥フミを試す」か「測候士コハクを試す」で、その場で動きを確かめます。コハクのコートと帽子は色見本のほか、カラーピッカーで自由に染められます。「この色で保存」で、選んだ色の VRM を持ち帰れます。元の [Fumi.glb](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Fumi.glb) と [Kohaku.vrm](https://github.com/dj-thank/kazemachi-islands/releases/download/v8.1.0/Kohaku.vrm) も配布しています。「この姿で歩く」で出発。**0** で追従視点と一人称を切り替えます。**F** は飛行と着地です。壁際ではカメラを近づけます。

![風待ち衣装室。モデルをドラッグで回し、歩行や飛行を試す](docs/wardrobe.jpg)

- 外部ファイルを参照しない、非圧縮の GLB 2.0 またはこの形式で読み込める VRM が対象です。上限は20 MiB、18万頂点、18万三角形、256ノード。画像は埋め込みの PNG または JPEG が8点まで、各辺2,048ピクセル以下です。[検査項目](work/voyager/bloomnight/wardrobe/validate.mjs)。
- 内蔵の歩行や挨拶の動き、対応する VRM 0 / 1 の人型ボーンや Mixamo の関節を使います。表情、揺れ物、専用シェーダー、足の逆運動学の完全再現は対象外です。「正面を90°回す」で向きを直せます。
- 自分で読み込んだモデルが保存されている間は、見本で上書きすることを防ぐため、試着ボタンを隠します。コハクの染め替え機能は衣装室の見本に使えます。プレイヤーが読み込んだファイルは編集しません。
- 取り込んだモデルはその端末のブラウザに保存します。共有する姿は基本の5種類と色です。モデル本体、ファイル名、画像、音声はほかのプレイヤーに送信しません。「端末からモデルを忘れる」で保存分を消せます。

## 一日と三島の渡り便

現実の1分で群島の時計が1時間進みます。真夜中、夜明け、朝、昼、夕暮れ、夜で空と暮らしが変わります。地域の天気と催しは同じ時計を使います。「旅じたく」で景色の時計、天候、街のお誘いを個別に変更できます。

足元の封筒を三つたどって **E**。または「いま」から直接、催しに参加します。星図、花、帆、鐘、灯り舟の五つの遊びがあります。最初のしるしを押すと、隣り合う三つの島を巡る道順が旅券に載ります。三つそろうと、足跡が星になります。日付の切り替えは日本時間の午前0時です。日替わりの道順と共有の灯りが更新され、集めた街の記録は残ります。

## 続きから遊ぶ

- 地上の最後の場所と向き、訪れた街、消印、しるし、お気に入りをブラウザに保存します。空中や列車の座席を次の出発点にはしません。地形が変わったときは街路に戻ります。
- 「旅の記録」→「書き出す」で旅券の JSON を保存します。別のブラウザでは「読み込む」で記録を合わせ、読み込んだ旅の最後の場所から出発できます。最新の立ち寄り先とお気に入りは各24件、日付入りのしるしは直近1,503件までです。モデルと端末設定は別に保管します。
- 公開サイトでは、ログインした本人が「預ける」を選ぶと自分の旅券をバックアップできます。別端末で同じアカウントから「統合して再開」を選びます。別端末が先に更新した場合は古い記録による上書きを止めます。「預けた分を消す」でサーバー上の控えだけを削除できます。ゲスト、一般向け Worker、単体ファイルでは JSON を使います。
- 単体 HTML の保存可否はブラウザの設定によります。ファイルの移動やブラウザのデータ消去の前に旅券を書き出してください。

## つながり方と保存期間

タイトル画面の接続切替か「旅じたく」の「ほかの旅人と出会う」で、ひとり旅に切り替えられます。ウェブ版は初期設定でオンラインです。参加すると街の番号、位置と向き、動作、基本の姿と色、定型の合図を共有します。五軒通りの案内図から「名前・チャット」を開くと、同じ街でひとことを交換できます。愛称は16文字以内で、このブラウザに保存します。空欄で匿名に戻ります。オンライン中の愛称、滞在する街、接続番号は全体の名簿に載ります。愛称は本人確認には使えません。同じ名前の旅人は # の後の8桁で見分けられます。「旅人を探す」で名前・番号・街を検索し、訪ねる街を選んでください。表示するのは同じ街の近くの旅人から最大16人です。発言は72文字以内、1人1件、直近12人分を2分間表示します。「隠す」は今のページ内で有効です。送信間隔は6秒、同じ文の再送は45秒です。空白や記号だけの変更、文字の過剰な繰り返しや、複数人による同じ長文の連投も抑えます。期限が切れた発言は投稿時や在席更新時に順次削除します。連絡先や個人情報は書かないでください。通信断中もひとりで歩けます。混雑で満員になると時計に再接続までの秒数が表示され、そのまま遊びながら24〜32秒後にもう一度入場を試みます。

| 項目 | サーバーに残す内容 |
| --- | --- |
| 在席 | タブごとの一時識別子のハッシュと最新の位置・短い移動経路。最後の受信から39秒後に人数と表示から除外します。 |
| 街のひとこと | 接続のハッシュ、街、時刻、本文と連投判定用の印。印は日替わりの投稿者ハッシュと、空白や記号を除いた本文のハッシュです。投稿者の判定には、ログイン中はサイト内の利用者番号、ゲストはブラウザ内の参加番号を使います。 |
| 待ち合わせ | 参加中の在席レコードに切符のハッシュを紐付けます。参加用の番号はリンク末尾にあり、参加時にサーバーへ送ります。旅券やアバターには含めません。 |
| 催しの灯り | 日付、街、日ごとに変わる参加識別子のハッシュ、点灯時刻。同じ日、同じ街では一度だけ数えます。 |
| 星鯨号 | 航海番号、その便だけの参加識別子のハッシュ、船に届いた順番と時刻。同じ便への再送は元の順番を返します。 |
| 任意の旅券 | サイト内のアカウント識別子のハッシュ、旅券の進行データ、版番号と保存時刻。本人が預けた場合に保持します。 |

期限切れの在席、3日前より古い日付の灯り、前便より前の乗船記録は、その後の位置更新に合わせて少量ずつ整理します。表示上の期限切れと実際の削除時刻には差があります。端末の保存領域を消したゲストは別の旅人になります。

空では離陸した街から現在の空域へ在席を移します。地上の保存地点は着地まで変わりません。混雑時の立ち位置と、同じ航路を飛ぶ仲間の表示位置は、視界が重ならないよう各端末で調整します。通信の遅れや街の切替で仲間が一時的に見えないことがあります。

## 混雑した街では

- 大環港と500の街を別々の部屋として扱います。街を移ると、移動先の在席確認を終えてから新しい部屋の配信を受けます。近くの最大16人に待ち合わせ相手を優先して含めます。名簿は開いたときだけ読み込みます。
- Worker では街ごとに位置の並べ替えと保存待ちの行列を共有します。動きをまとめて書き込み、別の Worker や HTTP から参加した人の位置と発言は共有の D1 から取り込みます。データベースは全街で1つです。別の処理環境から届く更新には間隔があります。全体で32人以下かつ街に12人以下と確認できる間は、動きと会話を短い間隔で取り込みます。人数が増えたときや集計が古いときは書き込みをまとめ、取り込みの間隔を広げます。
- 近くの人は細部まで動かし、遠くの人は色や姿勢を残した軽い立体でまとめて描きます。街の人数と直近の描画時間に応じ、表示解像度と同時に細かく動かす人数を2段階で下げます。混雑が解消すると元の設定に戻ります。
- 接続できない場合は HTTP で位置と会話を更新します。通信が途切れた直後は送信済みか分からない場合があるので、発言を自動再送しません。

## サーバーを動かす

配布版は `Kazemachi-Islands-Server-v8.1.zip` を展開し、書き込み可能な場所で `Start-Windows.cmd` または `node server.mjs` を実行します。Node.js 22.13 以上が必要です。通常のウィンドウとプライベートウィンドウでどちらも [星鯨号の乗り場](http://127.0.0.1:4173/?visit=whale&lang=ja) を開けば、一台で二人分を試せます。配布版は既定で `state/harbour.sqlite` を作成します。再配布に使用するのは未使用の元の ZIP です。

ソースから作る場合も Node.js 22.13 以上を使います。`npm ci` → `npm run build` → `npm test` → `npm run serve` の順で実行します。既定はこの PC の `127.0.0.1:4173` だけで待ち受けます。ポートが埋まっていれば `npm run serve -- --auto` を使ってください。

| 構成 | 通信とストレージ |
| --- | --- |
| `npm run serve` | Node.js、SQLite と WebSocket。周辺の変化を秒間最大6回送り、滞留した古いフレームは送りません。HTTP にも対応しています。 |
| `npm run portable` | `dist/portable` に必要なファイルをまとめます。`node server.mjs --memory` では在席や灯りも終了時に消えます。 |
| `npm run edge` | `dist/edge/client` に静的ファイル、`server/index.js` に Worker、`drizzle` に初期 SQL を出力します。接続先を設定したり公開したりする処理はありません。 |
| ChatGPT Sites | 静的ファイルと同一オリジンの Worker、D1。入場後は WebSocket で街の動きとチャットを配信します。接続できない場合は HTTP に切り替えます。本人用の旅券はこの環境だけで有効です。 |
| `npm run offline` | ビルド済み HTML に全録音を内蔵します。通信のない一人用です。 |

Node で在席や灯りを再起動後も保存するときは、書き込み可能な専用 SQLite ファイルを `KAZEMACHI_DB` に指定します。既定はメモリ内です。`PORT` と `KAZEMACHI_HOST` で待ち受け先を変更できます。`KAZEMACHI_HTTP_ONLY=1` は HTTP のみで確認する設定です。音声工房は常にループバックです。

外部配信には HTTPS と同一オリジンを使い、API をキャッシュ対象から外します。Node では WebSocket の転送と Host の保持が必要です。一般向け Worker では `wrangler.json` のサンプル ID を自分の D1 に差し替え、`DB` のバインドと [初期 SQL](drizzle/0000_tide.sql) を適用します。通常ビルドは転送されたユーザー識別ヘッダーを信用しません。続けて [街のチャット用 SQL](drizzle/0001_short_notes.sql)、[連投防止用 SQL](drizzle/0002_note_pacing.sql) を番号順に各1回適用してください。署名済みアカウントの入口を備えた Sites 用ビルドを一般のサーバーへ転用しないでください。

## 同時接続を再現する

検査先はすべて自動で立ち上げるローカル環境です。外部 URL の指定機能はありません。

```sh
npm ci
npm run build
npm test
npm run test:crowd
npm run test:mixed
npm run portable
npm run test:entry
npm ci --prefix tests/edge --ignore-scripts --no-audit --no-fund
npm run test:worker
npm run test:edge
```

`tests/crowd.mjs` は独立したサーバーと1,000本の WebSocket を使います。`KAZEMACHI_TEST_SECONDS` は各区間の秒数です。`tests/edge/run.mjs` はローカルの workerd と一時 D1 に1,000の HTTP クライアントを接続します。`KAZEMACHI_TEST_ROUNDS` は各区間の往復回数。`KAZEMACHI_TEST_LOSS=1` は切断と再接続拒否、`KAZEMACHI_TEST_CREW=1` は全員の寄港と点灯も確認します。`KAZEMACHI_TEST_RIBBONS=1` で5人ごとの合流も検査します。どちらも501か所への分散、1か所への集中、50か所への再移動を通します。

[負荷試験の記録](docs/LOAD-TESTS.md) に機材、条件、再送と限界をまとめました。初期の在席上限は1,600枠です。公開環境の実効上限はホストの制約、通信状況、書き込みの混雑によって変わります。実運用では [D1 の制限](https://developers.cloudflare.com/d1/platform/limits/) とホスト側の使用量、応答時間、失敗率を確認してください。接続が集中するときはプレイヤー単位の送信制限に加えて配信元で負荷を制御してください。

## English

Open the [wardrobe](https://kazemachi-islands.aicatchup.chatgpt.site/?visit=wardrobe&lang=en), pick a preset or import a self-contained GLB or compatible VRM. Try walking, flying and waving before you enter. Imported models stay in this browser. Other players see a preset and colour. Try Fumi the postal bird or dye the coat of Kohaku, the weather observer. Save a copy of Kohaku as a VRM in your chosen colour. Press **0** to change view and **9** to open the pass.

[Meet the Star Whale](https://kazemachi-islands.aicatchup.chatgpt.site/?visit=whale&lang=en) to find the current gathering. Send a light by tapping the whale. Every six minutes the ship moves to a new town. In the street, follow three letter seals or play from the Now tab. Collect stamps at three neighbouring stops to light a trail until midnight in Japan. The sky runs on a shared 24-minute cycle.

In **Now → Meet up**, create a 30-minute ticket. Share it privately. Everyone who joins with that link can see the current towns of other participants and a count for each town. Choose **Join this trip** to participate or **Not now** to keep walking. Your companions have a gold star. In **Towns → Party**, choose **Join party** to meet in another town. Press **F** in the plaza, pick the same destination and fly together. Tap **Send birds** when your wings are close. **Leave party** ends your own participation. The original link stays valid until it expires.

On the lane map, open **Name & chat**. Use up to 16 characters for your public nickname. Leave it empty to go back to a guest name. This browser remembers the nickname. Online travellers can use **Find travellers** to search the directory by name, session tag or town. The tag next to a name can change on reconnection. Names are not verified. Share no personal information. Each visitor can show one note of up to 72 characters for two minutes in the same town. The latest twelve are visible. You can mute a sender for the current page. Wait six seconds between notes and 45 seconds before repeating one. Rate checks use a daily hash of your site or browser ID and a normalized text hash. Expired notes and these hashes are removed in batches during posts and presence updates.

Online mode shares your nickname, town, session tag, position, direction, movements, costume, colour and preset gestures. Up to 16 travellers from the same town appear nearby. Select Solo to opt out. Presence drops out of the live count after 39 seconds without an update. Expired entries are swept in batches as other players visit.

Your latest safe stop and progress stay on your device. Export the pass from Journal before changing devices. On the hosted Site you can sign in and explicitly back up a private copy, merge it on another device or delete it. Local models stay out of the pass. The single-file edition works entirely offline.

The standalone server uses Node, SQLite and WebSocket. The Worker uses a WebSocket per active visitor with town-specific updates and an HTTP fallback. The towns share D1. Distant travellers use instanced geometry. Busy streets temporarily reduce rendering resolution without altering saved preferences. The [load tests](docs/LOAD-TESTS.md) run only on loopback. They measure simulated clients and do not establish live Internet capacity.
