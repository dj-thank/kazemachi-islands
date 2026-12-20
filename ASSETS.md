# 素材の利用とクレジット / Assets and credits

## 作品のどこを使えますか

- **プログラム、ビルド用スクリプト、開発文書**には [MIT](LICENSE) が適用されます。再配布するときは著作権表示と許諾文を残してください。
- **オリジナルの世界設定、架空の住民データ、町の名前と物語、台詞、英訳、模型の造形と動き、図録の見本写真、作品のスクリーンショット**について、著作者が持つ権利を [CC0 1.0](THIRD_PARTY/CC0-1.0.txt) で提供します。町を引っ越したり、色を塗り替えたり、自分のゲームや映像に登場させたりできます。プログラムで模型を生成する場合、プログラム本体は MIT です。
- **完成音源**は公開版のゲーム・素材と一緒に配布します。作者が持つ録音・編集・創作上の権利は、権利を持つ範囲で同じく CC0 1.0 とします。AI生成物の著作物性や第三者の権利、利用者がモデル提供者と交わす契約について、追加の権利を付与するものではありません。
- ライブラリ、モデル、各サービスの名前と商標には独自の条件があります。重み、実行バイナリ、音声サービスのアカウントやキーは含みません。人の声の無断複製、声を使ったなりすまし、所属や公認を偽る使い方は避けてください。

## 空の郵便船と旅人

星鯨号、衣装室の5種類の姿、郵便鳥フミの見本 `Fumi.glb`、測候士コハクの見本 `Kohaku.vrm` とその染め替え、風の旅券の挿絵と空の印刷画も、この作品のオリジナル素材です。造形は CC0 1.0、作成用のコードは MIT。プレイヤーが持ち込んだモデルの利用条件は、そのモデルの作者や配布元が定めます。

## 音を作った道具

全501曲と以前からの街の楽曲・発車音は [ACE Music](https://acemusic.ai) の **ACE Music v1 Flash** から制作しました。町ごとの曲名・制作時の指定テンポ・拍子・調性は `atelier/post.json` にあります。これらは制作時の指定値で、録音を採譜した実測値とは異なる場合があります。モデルを利用する場合は [Community License](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash/blob/main/LICENSE) に従ってください。特に第5条3項の学習用途の制約を確認してください。

声は [Irodori-TTS v5 Small](https://huggingface.co/Aratako/Irodori-TTS-v5-Small) と [v4.1 Small MF](https://huggingface.co/Aratako/Irodori-TTS-v4.1-Small-MF) を使いました。人物はすべて架空です。役ごとに合成した声を使い、本人の呼びかけと手紙の声をそろえました。音の郵便局の案内放送も公開用の合成音声です。任意のローカル版は [speech.cpp](https://github.com/nyosegawa/speech.cpp/releases/tag/v0.18.0) と [Irodori の GGUF 版](https://huggingface.co/sakasegawa/Irodori-TTS-v4.1-Small-MF-GGUF) を別途使用します。音声を生成する場合はモデルのライセンスと倫理条件を確認してください。

## Code and assets in English

The game and build tools are [MIT licensed](LICENSE). The creators dedicate the original fictional setting, dialogue, translations, character data, original visual assets, 3D geometry and motion, thumbnails, screenshots and their own rights in the finished recordings and edits under [CC0 1.0](THIRD_PARTY/CC0-1.0.txt). This covers only rights the creators hold. Copyright eligibility of generated material varies. No third-party rights, model weights or endorsements are granted.

The game ships rendered recordings, including music made with [ACE Music](https://acemusic.ai) and synthetic Japanese performances made with Irodori. The tempo, meter and key in the catalogue describe the production brief. Check the model terms linked above when using the models, especially the ACE terms on training and the Irodori terms on impersonation and consent. The optional Windows CPU studio relies on the separate speech.cpp and Irodori GGUF downloads. The local speaker references are restricted to the game's fictional cast.

The Star Whale, the five wardrobe designs and the wearable samples Fumi.glb and Kohaku.vrm are original CC0 assets. Travellers retain their own model files on their devices. Player imports are outside this release.

- [ws](THIRD_PARTY/ws-LICENSE.txt) 8.23.4, MIT
- [Three.js](THIRD_PARTY/three-LICENSE.txt) 0.180.0, MIT
- [esbuild](THIRD_PARTY/esbuild-LICENSE.txt) 0.25.11, MIT
- [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)
