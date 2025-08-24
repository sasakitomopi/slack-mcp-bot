import path from 'path';
import { fileURLToPath } from 'url';
import nodeExternals from 'webpack-node-externals';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  // エントリーポイント
  entry: './src/index.ts',
  
  // ターゲット環境
  target: 'node',
  
  // 出力設定
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.js',
    clean: true, // ビルド前にdistディレクトリをクリーンアップ
    module: false, // CommonJS形式で出力
  },
  
  // モジュール解決設定
  resolve: {
    extensions: ['.ts', '.js'],
    // TypeScriptファイルで拡張子なしimportを可能にする
  },
  
  // ローダー設定
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
    ],
  },
  
  // Node.jsの外部依存関係を除外（node_modulesはバンドルしない）
  externals: [nodeExternals()],
  
  // ソースマップ生成
  devtool: 'source-map',
  
  // モード別設定
  optimization: {
    minimize: false, // Node.jsアプリなので最小化は無効
  },
  
  // 実行時設定
  node: {
    __dirname: false,
    __filename: false,
  },
};
