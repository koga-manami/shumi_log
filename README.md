# しゅみろぐ

観劇やライブの記録アプリ

## 技術スタック

- **フロントエンド/バックエンド**: Next.js 15 (App Router) + TypeScript
- **認証**: NextAuth.js v5
- **ORM**: Prisma
- **DB**: PostgreSQL
- **スタイリング**: Tailwind CSS

## 必要な環境変数

`.env.example` を `.env` にコピーして、以下の環境変数を設定してください。

| 環境変数 | 説明 | 例 |
|----------|------|-----|
| `DATABASE_URL` | PostgreSQL接続文字列 | `postgresql://postgres:postgres@localhost:5433/postgres` |
| `NEXTAUTH_URL` | アプリケーションのURL | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | NextAuth用のシークレットキー | ランダムな文字列 |
| `ADMIN_EMAIL` | 管理者のメールアドレス | `admin@example.com` |
| `ADMIN_PASSWORD` | 管理者のパスワード | `password123` |

## ローカル起動手順

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

```bash
cp .env.example .env
# .env ファイルを編集して環境変数を設定
```

### 3. データベースの起動（Docker使用）

```bash
docker-compose up -d
```

### 4. Prismaクライアントの生成

```bash
npx prisma generate
```

### 5. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで http://localhost:3000 にアクセスしてください。

## ログイン情報（開発用）

- メールアドレス: `admin@example.com`
- パスワード: `password123`

※ 本番環境では必ず環境変数を変更してください。

## プロジェクト構造

```
/src
  /app          - Next.js App Router ページ
  /lib          - ユーティリティ、認証設定
/prisma         - Prismaスキーマ
/public         - 静的アセット
/docs           - ドキュメント
/tests          - テストコード
```

## 開発ワークフロー

- `main`: 本番ブランチ
- `develop`: 開発ブランチ
- `feature/*`: 作業ブランチ

1. `develop` から作業ブランチを作成
2. プルリクエストは `develop` 宛に出す
