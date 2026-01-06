# Ai-automation-02
最新のYouTube動画がgmailに転送される仕組み。AIで重要か判定し、重要だった場合要約される。

# 📩 Daily News Summary Automation (GAS)

毎朝、自動で **最新の海外ビジネスニュースをAIが要約してGmailに送信する**  
Google Apps Script（GAS）製のニュース収集・要約システムです。

---

## 🔍 概要

このプロジェクトは以下を自動で行います：

- NewsAPIから最新の米国ビジネスニュースを取得
- ランダムに記事を抽出
- Hugging FaceのAIモデルで要約
- Gmailにまとめて送信
- 信頼できるニュースサイト（BBC / CNN / Economist）のリンクを併記

---

## 🛠 使用技術

- **Google Apps Script (JavaScript)**
- **NewsAPI**
- **Hugging Face Inference API**
  - `sshleifer/distilbart-cnn-12-6`
- **Gmail API（GmailApp）**

---

## 📌 機能

- 📰 最新ニュース取得（最大30件）
- 🎲 ランダム5記事抽出
- 🤖 AIによる自動要約
- 📧 Gmail自動送信
- 🔗 信頼性の高いニュースソースリンク付き

---

## 📂 ファイル構成

