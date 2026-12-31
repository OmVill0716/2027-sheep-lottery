# 2027年 新春羊くじ

今年こそ、羊に会える気がする。

年始の挨拶として遊べるブラウザゲームです。1連か10連を選び、おみくじを開いて結果を楽しめます。`npm run dev` で起動したアプリで、タイトルから提供割合と新年の挨拶まで遊べます。Storybookには、固定サンプルで画面を確認するレビュー用のプレビューを残しています。

## ローカルでの確認

Node.js 20.19以上（開発ではNode.js 22で確認）とnpmを使います。

```sh
npm ci                   # ロックファイルどおりに依存を導入
npm run dev              # アプリを開発サーバーで起動
npm run storybook        # Storybookを起動（http://localhost:6006）
npm run typecheck        # 型チェック
npm test                 # 単体テスト（抽選と状態遷移、Vitest）
npm run test:e2e         # 画面の通しテスト（Playwright、PC幅とスマートフォン幅）
npm run build            # アプリを dist/ にビルド
npm run build-storybook  # Storybookを storybook-static/ にビルド
```

`npm run test:e2e` は、Playwright専用の開発サーバーを `http://127.0.0.1:4317` で起動して実行します。初回はブラウザの導入が必要です（`npx playwright install chromium`）。

スマートフォンで確認する場合は、PCと同じネットワークにつなぎ、`npm run dev` または `npm run storybook` の起動時に表示されるネットワーク側のURLを開きます（`npm run dev` では `npm run dev -- --host` で起動します）。

## 構成

| 場所 | 内容 |
| --- | --- |
| `src/game/draw.ts` | 抽選。乱数関数を受け取る純粋な処理で、1連・10連の結果と演出をまとめて確定する |
| `src/game/playState.ts` | プレイ進行の状態遷移（reducer）。乱数を使わない |
| `src/App.tsx` | 進行状態を持ち、`src/screens/` の6画面に渡す |
| `src/stories/` | Storybookのレビュー用プレビューと固定サンプル |
| `e2e/` | Playwrightのテスト |

## 開発資料

- [要件](docs/requirements.md)
- [仕様一覧（結末を含みます）](docs/specification/index.md)
- [画面設計（結末を含みます）](docs/design/wireframes.md)

## ライセンスと画像素材

ソースコードは [MITライセンス](LICENSE) で公開します。

画像素材はGoogle Geminiで生成し、配信用にWebPへ変換しています。このリポジトリの画像素材は自由に利用・改変・再配布できます。
