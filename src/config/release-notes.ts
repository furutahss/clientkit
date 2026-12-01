import type { LocalizedText } from "@/config/tools";

export type ReleaseNoteType = "feature" | "improvement" | "fix" | "chore";

export type ReleaseNoteEntry = {
  type: ReleaseNoteType;
  title: LocalizedText;
};

export type ReleaseNoteGroup = {
  /** ISO形式の日付（YYYY-MM-DD） */
  date: string;
  entries: ReleaseNoteEntry[];
};

/**
 * リリースノート。日付が新しい順に記載する。
 * GitHubのコミット履歴を基に、リリース内容を人が読みやすい形にまとめたもの。
 */
export const releaseNotes: ReleaseNoteGroup[] = [
  {
    date: "2026-12-01",
    entries: [
      { type: "improvement", title: { ja: "QRコード生成でデザインを変更できるように（ドット・角の形、角の色、グラデーション、中央へのロゴ画像と枠、デザインのプリセット、生成時の読み取りテスト）", en: "The QR code generator now supports custom designs: dot and corner shapes, corner color, gradients, a framed center logo, design presets, and an automatic scan test" } },
    ],
  },
  {
    date: "2026-11-26",
    entries: [
      { type: "improvement", title: { ja: "Markdown表ツールがExcelに対応（コピーしたセルを貼り付けるとMarkdownの表に、Markdownの表はExcelへ貼り付けられる形に自動で変換）", en: "The Markdown table tool now works with Excel: pasted cells become a Markdown table, and a Markdown table becomes cells you can paste back into Excel" } },
    ],
  },
  {
    date: "2026-11-13",
    entries: [
      { type: "feature", title: { ja: "Web・通信ツールを追加（HTTPヘッダー診断、OGP・JSON-LD・sitemap検証、SPF/DKIM/DMARC、メールヘッダー、IPv6、アクセスログ、OpenAPIビューア）", en: "Added web and network tools: HTTP header analyzer, OGP, JSON-LD, and sitemap checkers, SPF/DKIM/DMARC, email headers, IPv6, access logs, and an OpenAPI viewer" } },
      { type: "feature", title: { ja: "セキュリティ系ツールを追加（JWT署名・検証、Webhook署名検証、鍵のPEM⇄JWK変換、SSH鍵・CSR解析、TOTP、テキスト暗号化、SAML、SRI、ID解析、チェックディジット、IAMポリシー解説）", en: "Added security tools: JWT signing and verification, webhook signatures, PEM ⇄ JWK keys, SSH key and CSR inspection, TOTP, text encryption, SAML, SRI, ID inspection, check digits, and an IAM policy explainer" } },
      { type: "feature", title: { ja: "データ変換ツールを追加（jq、JSON修復、JSON→各言語の型、JSON Schema→サンプル、XML・XPath、MessagePack/CBOR、Protobuf、GraphQL、NDJSON、ダミーデータ、Markdown表、ZIP）", en: "Added data tools: jq, JSON repair, JSON to types, schema samples, XML and XPath, MessagePack/CBOR, Protobuf, GraphQL, NDJSON, dummy data, Markdown tables, and ZIP" } },
      { type: "feature", title: { ja: "テキスト・日時ツールを追加（文字コード判定・文字化け修復、エスケープ、ケース変換、行の操作、基数変換・ビット演算、IEEE 754、Intlプレイグラウンド）", en: "Added text tools: encoding detection and mojibake repair, escaping, case conversion, line tools, radix and bitwise calculator, IEEE 754, and an Intl playground" } },
      { type: "feature", title: { ja: "開発・インフラ系ツールを追加（CSS詳細度・単位・グラデーション、HTML→JSX、glob、diffビューア、MySQL EXPLAIN、スキーマ差分、Terraform plan、Kubernetes、Docker、GitHub Actions、ロックファイル差分、package.jsonチェック、フォルダ比較、バンドル内訳）", en: "Added developer and infrastructure tools: CSS specificity, units, and gradients, HTML to JSX, glob, a diff viewer, MySQL EXPLAIN, schema diff, Terraform plan, Kubernetes, Docker, GitHub Actions, lockfile diff, a package.json checker, folder compare, and a bundle analyzer" } },
      { type: "feature", title: { ja: "画像・フォント系ツールを追加（BlurHash、レスポンシブ画像、OGP画像、バーコード、フォント情報、カラースケール）。キーボードイベント検査も追加", en: "Added image and font tools: BlurHash, responsive images, OGP images, barcodes, a font inspector, and color scales, plus a keyboard event inspector" } },
      { type: "chore", title: { ja: "SEO監査スクリプトが、追加ツールの定義（複数ファイル）を読み込めるように対応", en: "Updated the SEO audit script to load the new multi-file tool definitions" } },
    ],
  },
  {
    date: "2026-11-05",
    entries: [{
      type: "feature",
      title: {
        ja: "パスワード強度チェッカーを追加（ブラウザ内で簡易判定）",
        en: "Added a password strength checker with a local, basic assessment",
      },
    }],
  },
  {
    date: "2026-10-29",
    entries: [{
      type: "feature",
      title: {
        ja: "バイナリファイルを16進数・ASCIIで確認できるHexビューアを追加",
        en: "Added a binary and hex viewer with hexadecimal and ASCII output",
      },
    }],
  },
  {
    date: "2026-10-28",
    entries: [
      {
        type: "feature",
        title: {
          ja: "TeXの数式をPNG・SVG画像に変換するツールを追加",
          en: "Added a TeX formula to image (PNG, SVG) converter",
        },
      },
    ],
  },
  {
    date: "2026-10-18",
    entries: [
      {
        type: "feature",
        title: {
          ja: "OpenAPI互換性チェッカーを追加（OpenAPI 3.0.x対応）",
          en: "Added an OpenAPI compatibility checker (OpenAPI 3.0.x)",
        },
      },
      {
        type: "feature",
        title: {
          ja: ".gitignoreルール検証ツールを追加",
          en: "Added a .gitignore tester",
        },
      },
      {
        type: "feature",
        title: {
          ja: "SemVer範囲チェッカーを追加",
          en: "Added a SemVer range checker",
        },
      },
      {
        type: "feature",
        title: {
          ja: "IPv4 CIDR・サブネット計算ツールを追加",
          en: "Added an IPv4 CIDR and subnet calculator",
        },
      },
      {
        type: "feature",
        title: {
          ja: "JSONからJSON Schemaを生成するツールを追加",
          en: "Added a JSON to JSON Schema generator",
        },
      },
      {
        type: "feature",
        title: {
          ja: "chmodパーミッション計算ツールを追加",
          en: "Added a chmod permission calculator",
        },
      },
      {
        type: "feature",
        title: {
          ja: "PostgreSQL実行計画ビューアを追加",
          en: "Added a PostgreSQL EXPLAIN viewer",
        },
      },
      {
        type: "feature",
        title: {
          ja: "Source Mapによるスタックトレース復元ツールを追加",
          en: "Added a source map stack trace resolver",
        },
      },
      {
        type: "feature",
        title: {
          ja: "robots.txtルール検証ツールを追加",
          en: "Added a robots.txt tester",
        },
      },
      {
        type: "feature",
        title: {
          ja: "翻訳プレースホルダー整合チェックツールを追加",
          en: "Added a translation placeholder checker",
        },
      },
    ],
  },
  {
    date: "2026-10-17",
    entries: [
      {
        type: "feature",
        title: {
          ja: "JSON構造比較ツールを追加",
          en: "Added a JSON structural diff tool",
        },
      },
      {
        type: "feature",
        title: {
          ja: "CSV突合・差分抽出ツールを追加",
          en: "Added a CSV reconcile and diff tool",
        },
      },
      {
        type: "feature",
        title: {
          ja: "Unicode・不可視文字解析ツールを追加",
          en: "Added a Unicode and invisible character inspector",
        },
      },
      {
        type: "feature",
        title: {
          ja: "JSON Schemaバリデーターを追加（Draft 2020-12対応）",
          en: "Added a JSON Schema validator (Draft 2020-12)",
        },
      },
      {
        type: "feature",
        title: {
          ja: ".env比較・整合チェックツールを追加",
          en: "Added a .env compare and check tool",
        },
      },
      {
        type: "feature",
        title: {
          ja: "画像差分ビューアを追加（スライダー・重ね合わせ・ピクセル差分）",
          en: "Added an image diff viewer (slider, overlay, and pixel diff)",
        },
      },
      {
        type: "feature",
        title: {
          ja: "CSV・JSONからSQL INSERT文を生成するツールを追加（PostgreSQL向け）",
          en: "Added a CSV / JSON to SQL INSERT generator (PostgreSQL)",
        },
      },
    ],
  },
  {
    date: "2026-10-15",
    entries: [
      {
        type: "feature",
        title: {
          ja: "パスワードハッシュ生成・検証ツールを追加（Argon2id/Argon2i/Argon2d・bcrypt・scrypt・PBKDF2、パラメータ・ソルト指定とハッシュの照合に対応）",
          en: "Added a password hash generator and verifier (Argon2id/Argon2i/Argon2d, bcrypt, scrypt, and PBKDF2, with custom parameters and salts, plus hash verification)",
        },
      },
      {
        type: "improvement",
        title: {
          ja: "ハッシュ値生成・照合ツールにSHA-224・SHA-3・Keccak-256・BLAKE2b/BLAKE2s・BLAKE3・RIPEMD-160・CRC32・xxHash64を追加",
          en: "Added SHA-224, SHA-3, Keccak-256, BLAKE2b/BLAKE2s, BLAKE3, RIPEMD-160, CRC32, and xxHash64 to the hash generator",
        },
      },
    ],
  },
  {
    date: "2026-10-11",
    entries: [
      {
        type: "feature",
        title: {
          ja: "UUID生成ツールを追加（v4/v7、最大1,000個の一括生成、コピー・テキスト保存に対応）",
          en: "Added a UUID generator (v4/v7, up to 1,000 values at once, clipboard copy, and text export)",
        },
      },
    ],
  },
  {
    date: "2026-10-07",
    entries: [
      {
        type: "feature",
        title: {
          ja: "画像の背景除去ツールを追加（透過・単色・ぼかし・画像への差し替え、ブラシ修正に対応）",
          en: "Added a background remover (transparent, solid color, blurred, or image backgrounds, with brush touch-ups)",
        },
      },
      {
        type: "feature",
        title: {
          ja: "動画→GIF変換・動画圧縮ツールを追加（トリミング・ディザリング・目標サイズ指定に対応）",
          en: "Added a video to GIF converter and video compressor (trimming, dithering, and target file size)",
        },
      },
    ],
  },
  {
    date: "2026-10-06",
    entries: [
      {
        type: "feature",
        title: {
          ja: "日本語テキスト正規化・不可視文字検出ツールを追加（表記ゆれの統一・機種依存文字の展開・差分表示に対応）",
          en: "Added a Japanese text normalizer and invisible character detector (unifies variants, expands platform-dependent characters, and shows a diff)",
        },
      },
      {
        type: "feature",
        title: {
          ja: "Mermaid図エディタを追加（8種類のテンプレート、SVG・PNG書き出し、URLでの共有に対応）",
          en: "Added a Mermaid diagram editor (8 templates, SVG and PNG export, and sharing via URL)",
        },
      },
      {
        type: "feature",
        title: {
          ja: "HTML/CSS/JS整形・Minifyツールを追加（SCSS・Less・TypeScriptの整形、gzip後のサイズ比較に対応）",
          en: "Added an HTML/CSS/JS formatter and minifier (formats SCSS, Less, and TypeScript, with gzip size comparison)",
        },
      },
      {
        type: "feature",
        title: {
          ja: "cURL→コード変換ツールを追加（fetch・axios・Python・C#・Goに対応、機密情報のマスキング付き）",
          en: "Added a cURL to code converter (fetch, axios, Python, C#, and Go, with secret masking)",
        },
      },
      {
        type: "feature",
        title: {
          ja: "請求書・見積書作成ツールを追加（インボイス制度の記載事項・税率ごとの端数処理・源泉徴収・PDF出力に対応）",
          en: "Added an invoice and estimate generator (Japanese qualified invoice details, per-rate tax rounding, withholding tax, and PDF output)",
        },
      },
      {
        type: "feature",
        title: {
          ja: "OCR（画像から文字認識）ツールを追加（日本語・縦書き・範囲指定・前処理に対応）",
          en: "Added an OCR tool to extract text from images (supports Japanese, vertical text, area selection, and preprocessing)",
        },
      },
      {
        type: "feature",
        title: {
          ja: "Excel（xlsx）→CSV/JSON変換ツールを追加（xls・ods、Shift_JIS出力、全シートのZIP保存に対応）",
          en: "Added an Excel (xlsx) to CSV/JSON converter (supports xls and ods, Shift_JIS output, and a ZIP of every sheet)",
        },
      },
    ],
  },
  {
    date: "2026-10-03",
    entries: [
      {
        type: "chore",
        title: {
          ja: "プライバシーポリシーページを追加",
          en: "Added a Privacy Policy page",
        },
      },
    ],
  },
  {
    date: "2026-09-28",
    entries: [
      {
        type: "feature",
        title: {
          ja: "フォルダ構成ツリー出力ツールを追加（ZIP・TAR・TAR.GZの中身の表示にも対応）",
          en: "Added a folder tree generator (also lists the contents of ZIP, TAR, and TAR.GZ archives)",
        },
      },
    ],
  },
  {
    date: "2026-09-25",
    entries: [
      {
        type: "improvement",
        title: {
          ja: "Markdownエディタで、Markdownファイル（.md など）の読み込みに対応",
          en: "The Markdown editor can now open Markdown files (.md, etc.)",
        },
      },
    ],
  },
  {
    date: "2026-09-23",
    entries: [
      {
        type: "improvement",
        title: {
          ja: "メニューとトップページのツールの並び順を、関連するツールが隣り合うように整理",
          en: "Reordered tools in the menu and on the home page so related tools appear together",
        },
      },
      {
        type: "feature",
        title: {
          ja: "QRコード生成・読み取りツールを追加",
          en: "Added a QR code generator & reader",
        },
      },
      {
        type: "feature",
        title: {
          ja: "SVG最適化・PNG変換ツールを追加",
          en: "Added an SVG optimizer & PNG converter",
        },
      },
      {
        type: "feature",
        title: {
          ja: "ファビコン一括生成ツールを追加",
          en: "Added a favicon generator",
        },
      },
      {
        type: "feature",
        title: {
          ja: "SQL DDL→Prisma変換ツールを追加",
          en: "Added a SQL DDL to Prisma schema converter",
        },
      },
      {
        type: "feature",
        title: {
          ja: "Prisma→Zodスキーマ生成ツールを追加",
          en: "Added a Prisma to Zod schema generator",
        },
      },
      {
        type: "feature",
        title: {
          ja: "X.509証明書（PEM）デコーダーを追加",
          en: "Added an X.509 certificate (PEM) decoder",
        },
      },
      {
        type: "feature",
        title: {
          ja: "JSONPathクエリ抽出ツールを追加",
          en: "Added a JSONPath query tool",
        },
      },
      {
        type: "feature",
        title: {
          ja: "YAML/TOML/JSON相互変換ツールを追加",
          en: "Added a YAML/TOML/JSON converter",
        },
      },
      {
        type: "feature",
        title: {
          ja: "cron式の解説・次回実行日時ツールを追加",
          en: "Added a cron expression explainer with next run times",
        },
      },
      {
        type: "feature",
        title: {
          ja: "Unixタイムスタンプ・タイムゾーン変換ツールを追加",
          en: "Added a Unix timestamp & time zone converter",
        },
      },
      {
        type: "feature",
        title: {
          ja: "UUID/ULID・パスワード生成ツールを追加",
          en: "Added a UUID/ULID & password generator",
        },
      },
      {
        type: "feature",
        title: {
          ja: "ログ・HARの機密情報マスキングツールを追加",
          en: "Added a log & HAR sensitive data masking tool",
        },
      },
      {
        type: "feature",
        title: {
          ja: "テキスト差分比較（Diff）ツールを追加",
          en: "Added a text diff comparison tool",
        },
      },
      {
        type: "feature",
        title: {
          ja: "画像のEXIF・位置情報削除ツールを追加",
          en: "Added an image EXIF & location data remover",
        },
      },
      {
        type: "feature",
        title: {
          ja: "PDF結合・分割・ページ抽出ツールを追加",
          en: "Added a PDF merge, split & page extraction tool",
        },
      },
    ],
  },
  {
    date: "2026-09-21",
    entries: [
      {
        type: "feature",
        title: {
          ja: "スクリーンショット加工ツールを追加",
          en: "Added a screenshot editor tool",
        },
      },
      {
        type: "feature",
        title: {
          ja: "トップページにファイルのスマートドロップ機能を追加",
          en: "Added smart file drop to the home page",
        },
      },
    ],
  },
  {
    date: "2026-09-20",
    entries: [
      {
        type: "feature",
        title: {
          ja: "CSV加工ツール（テーブル編集）を追加",
          en: "Added a CSV editing tool (table editor)",
        },
      },
      {
        type: "fix",
        title: {
          ja: "モバイルドロワーの高さ計算を修正しはみ出しを防止",
          en: "Fixed the mobile drawer height calculation to prevent overflow",
        },
      },
      {
        type: "improvement",
        title: {
          ja: "モバイルドロワーのスクロールとカテゴリ別開閉に対応",
          en: "Improved mobile drawer scrolling and per-category collapse",
        },
      },
      {
        type: "feature",
        title: {
          ja: "モックデータ&テストコード生成器を追加",
          en: "Added a mock data & test code generator",
        },
      },
      {
        type: "feature",
        title: {
          ja: "Prisma Schema ビジュアルER図ツールを追加",
          en: "Added a Prisma schema visual ER diagram tool",
        },
      },
      {
        type: "feature",
        title: {
          ja: "Prisma Repositoryコード生成ツールを追加",
          en: "Added a Prisma repository code generator",
        },
      },
      {
        type: "feature",
        title: {
          ja: "HARアナライザー（自動診断ダッシュボード）を追加",
          en: "Added a HAR analyzer with an automated diagnostics dashboard",
        },
      },
      {
        type: "improvement",
        title: {
          ja: "言語に依存しないfavicon/OGP画像を作成し、全ページに適用",
          en: "Applied locale-independent favicon/OGP images across all pages",
        },
      },
      {
        type: "improvement",
        title: {
          ja: "日英2言語対応（i18n）へリファクタリング（全11ツール対応）",
          en: "Refactored the site for Japanese/English i18n across all 11 tools",
        },
      },
      {
        type: "feature",
        title: {
          ja: "Markdownリアルタイムプレビュー・HTML変換ツールを追加",
          en: "Added a Markdown live preview & HTML conversion tool",
        },
      },
      {
        type: "feature",
        title: {
          ja: "JWTデコーダーツールを追加",
          en: "Added a JWT decoder tool",
        },
      },
    ],
  },
  {
    date: "2026-09-19",
    entries: [
      {
        type: "improvement",
        title: {
          ja: "既存ツールに共通の使い方・解説・FAQセクションを適用",
          en: "Added shared usage, about, and FAQ sections to existing tools",
        },
      },
      {
        type: "feature",
        title: {
          ja: "カラーコード変換・アクセシビリティ判定ツールを追加",
          en: "Added a color code converter & accessibility checker",
        },
      },
      {
        type: "feature",
        title: {
          ja: "SQL整形・クエリフォーマッターを追加",
          en: "Added a SQL formatter / query beautifier",
        },
      },
      {
        type: "feature",
        title: {
          ja: "ハッシュ値生成・照合ツールを追加",
          en: "Added a hash generator & verifier",
        },
      },
      {
        type: "feature",
        title: {
          ja: "URLエンコード・クエリパラメータ分解ツールを追加",
          en: "Added a URL encoder & query parameter parser",
        },
      },
      {
        type: "feature",
        title: {
          ja: "正規表現テスト・テキスト抽出ツールを追加",
          en: "Added a regex tester & text extractor",
        },
      },
      {
        type: "feature",
        title: {
          ja: "CSV/JSON変換ツールを追加",
          en: "Added a CSV/JSON converter",
        },
      },
      {
        type: "improvement",
        title: {
          ja: "画像圧縮ツールのリサイズをスライダー操作＆アスペクト比維持チェックに対応",
          en: "Improved the image compression tool with resize sliders & aspect-ratio lock",
        },
      },
      {
        type: "fix",
        title: {
          ja: "画像圧縮ツールでWebP非対応ブラウザのフォールバックを検知して警告表示",
          en: "Added WebP fallback detection and a warning for unsupported browsers",
        },
      },
      {
        type: "feature",
        title: {
          ja: "画像圧縮・フォーマット変換ツールを追加",
          en: "Added an image compression & format conversion tool",
        },
      },
      {
        type: "feature",
        title: {
          ja: "JSON整形・TypeScript型変換ツールを追加",
          en: "Added a JSON formatter & TypeScript type generator",
        },
      },
      {
        type: "improvement",
        title: {
          ja: "トップページから特徴セクションを削除",
          en: "Removed the features section from the home page",
        },
      },
      {
        type: "chore",
        title: {
          ja: "Cloudflare Pages向けにwrangler.jsoncを追加",
          en: "Added wrangler.jsonc for Cloudflare Pages",
        },
      },
      {
        type: "feature",
        title: {
          ja: "ClientKitを公開（プロジェクト基盤を構築）",
          en: "Launched ClientKit (initial project foundation)",
        },
      },
    ],
  },
];
