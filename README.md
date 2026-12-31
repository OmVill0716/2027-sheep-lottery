# 2027年 新春羊くじ

今年こそ、羊に会える気がする。

年始の挨拶として遊べるブラウザゲームです。1連か10連を選び、おみくじを開いて結果を楽しめます。現在はStorybookで画面を確認している段階です。

## ローカルでの確認

Node.js 20.19以上（開発ではNode.js 22で確認）とnpmを使います。

```sh
npm ci                   # ロックファイルどおりに依存を導入
npm run storybook        # Storybookを起動（http://localhost:6006）
npm run dev              # アプリを開発サーバーで起動
npm run typecheck        # 型チェック
npm run build            # アプリを dist/ にビルド
npm run build-storybook  # Storybookを storybook-static/ にビルド
```

スマートフォンで確認する場合は、PCと同じネットワークにつなぎ、`npm run storybook` の起動時に表示されるネットワーク側のURLを開きます。

## 開発資料

- [要件](docs/requirements.md)
- [仕様一覧（結末を含みます）](docs/specification/index.md)
- [画面設計（結末を含みます）](docs/design/wireframes.md)
