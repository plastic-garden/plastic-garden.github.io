# Plastic Garden
作詞・制作活動の公開アーカイブ。静的 HTML / CSS / JavaScript、外部ライブラリなし。

## 作品を登録する
`works.json` の `lyrics`（作詞）または `other`（その他の制作）へ追加します。
初期状態は実作品なし。下のデータは例であり、公開前に実際の情報に置き換えてください。

```json
{
  "lyrics": [
    {
      "title": "楽曲名",
      "date": "2026-08-15",
      "circle": "サークル名",
      "album": "アルバム名",
      "credit": "作詞",
      "description": "",
      "youtube": "",
      "url": "",
      "urlLabel": "作品公式サイト",
      "links": []
    }
  ],
  "other": [
    {
      "title": "アルバム特設サイト",
      "date": "2025-04-27",
      "circle": "サークル名",
      "credit": "Web制作",
      "url": "",
      "urlLabel": "制作サイト"
    }
  ]
}
```

- `title` は必須、他の項目は空欄または省略可。
- 日付は YYYY-MM-DD、日付の新しい順に自動表示（不明なら省略）。
- 作詞作品は新着5件を表示し、それより古い作品は View More / View Less で開閉します。件数は `script.js` 冒頭の `LYRICS_VISIBLE_COUNT` で変更できます。5件以下ではボタンを表示しません。
- トップのナビゲーションから Lyrics / Other Works / Contact に移動できます。Contact は連絡先登録時のみ表示します。
- `youtube` は動画 ID または HTTPS の YouTube 動画 URL。クリックするまで外部に接続しません。
- `url` と `links` は HTTPS のみ。`links` には `{"label":"配信サイト","url":"https://example.com/"}` のような追加リンクを入れられます。
- 画像・動画・リンクがなくても空白枠は表示されません。
- JSON の最後の要素にカンマを入れないでください。

## 紹介文・連絡先
`profile.json` を編集します。Contact は連絡先が入力されるまで非表示です。
- `emailDisplay`: 公開専用アドレスの加工表記（例: contact [at] example.com）
- `emailNote`: 例: [at] を @ に置き換えてください。
- `formUrl`: Google フォーム URL（任意）
- `xUrl`: X のプロフィール URL（任意）
- `contactText`: 連絡先の説明（任意）

公開リポジトリなので、加工表記も含めて全ファイルが公開されます。秘密の情報や本名・非公開アドレスを登録しないでください。

## ローカル確認
フォルダ内で `python -m http.server 8000` を実行し、http://localhost:8000/ を開きます。JSON の読み込みに HTTP が必要なため、index.html のダブルクリックでは動きません。

## GitHub Pages
リポジトリのルートに各ファイル（.nojekyll を含む）を置き、Settings > Pages から Deploy from a branch、main、/(root) を選択します。
実作品と連絡先を確認してから公開してください。標準 URL: https://plastic-garden.github.io/

## デザイン
ロゴはローカルの Bodoni Moda Regular の字形を SVG パスにアウトライン化。外部フォントの読み込みはありません。
シンボルはミント色 (#A8E6D3) の5枚花弁、初期18度、20秒で一周。
ロゴ上の花を押すと停止・再開でき、端末の「動きを減らす」にも対応します。
