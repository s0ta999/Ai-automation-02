function sendImportantYoutubeVideos() {

  const SEND_TO = 'xxxxxxxxxxx@gmail.com'; // ←自分のGmail

const CHANNELS = [
  {
    name: 'PIVOT 公式チャンネル',
    rss: 'https://www.youtube.com/feeds/videos.xml?channel_id=UC8yHePe_RgUBE-waRWy6olw'
  },
  {
    name: 'ReHacQ−リハック−【公式】',
    rss: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCG_oqDSlIYEspNpd2H4zWhw'
  },
  {
    name: 'TBS CROSS DIG with Bloomberg',
    rss: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCeCmAYh1ylwIsgGrmqaklzg'
  },
  {
    name: 'BBC News（世界ニュース）',
    rss: 'https://www.youtube.com/feeds/videos.xml?channel_id=UC16niRr50-MSBwiO3YDb3RA'
  },
  {
    name: 'CNN（米国・世界ニュース）',
    rss: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCupvZG-5ko_eiXAupbDfxWw'
  }
];


  const now = new Date();
  const hour = now.getHours();

  // ⛔ 夜23時〜3時は送らない（ただし4時でまとめる）
  if (hour >= 23 || hour < 4) {
    Logger.log('夜間スキップ中');
    return;
  }

  const props = PropertiesService.getScriptProperties();
  const lastChecked = props.getProperty('LAST_YT_CHECKED');
  const lastTime = lastChecked ? new Date(lastChecked) : new Date(0);

  let body = ' 新しいYouTube動画通知\n\n';
  let found = false;

  CHANNELS.forEach(ch => {

    const xml = UrlFetchApp.fetch(ch.rss).getContentText();
    const doc = XmlService.parse(xml);
    const root = doc.getRootElement();
    const ns = root.getNamespace();
    const entries = root.getChildren('entry', ns);

    entries.forEach(entry => {

      const published = new Date(entry.getChild('published', ns).getText());
      if (published <= lastTime) return;

      const title = entry.getChild('title', ns).getText();
      const link = entry.getChild('link', ns).getAttribute('href').getValue();

      const mediaNs = XmlService.getNamespace('http://search.yahoo.com/mrss/');
      const description =
        entry.getChild('group', mediaNs)
             .getChild('description', mediaNs)
             .getText();

      body += `【${ch.name}】\n`;
      body += `${title}\n`;

      // ★重要判定
      const isImportant = isImportantYoutubeVideo(title, description);

      if (isImportant) {
        const summary = summarizeYoutubeWithAI(title + '\n' + description);
        body += `AI要約:\n${summary}\n`;
      } else {
        body += `（重要判定なし）\n`;
      }

      body += `${link}\n`;
      body += '----------------------\n';
      found = true;
    });
  });

  if (found) {
    GmailApp.sendEmail(
      SEND_TO,
      hour === 4
        ? '📺【朝まとめ】YouTube新着動画'
        : '📺 YouTube新着動画通知',
      body
    );
  }

  // ★4時 or 5〜22時だけチェック時刻更新
  if (hour === 4 || (hour >= 5 && hour < 23)) {
    props.setProperty('LAST_YT_CHECKED', now.toISOString());
  }
}


/* ===== 重要度判定 ===== */
function isImportantYoutubeVideo(title, description) {

  const HF_API_KEY = 'xxxxxxxxxxxxxxxxxxxxxxxx';
  const url = 'https://router.huggingface.co/hf-inference/models/sshleifer/distilbart-cnn-12-6';

  const prompt = `以下の動画が重要かどうか判断してください。
返答は Yes または No のみ。
タイトル: ${title}
説明: ${description}`;

  const options = {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + HF_API_KEY },
    payload: JSON.stringify({ inputs: prompt }),
    muteHttpExceptions: true
  };

  const res = UrlFetchApp.fetch(url, options);
  const raw = res.getContentText();

  if (raw.startsWith('<')) return false;

  try {
    const data = JSON.parse(raw);
    const text = data[0].summary_text || data[0].generated_text;
    return text.toLowerCase().startsWith('yes');
  } catch {
    return false;
  }
}


/* ===== AI要約 ===== */
function summarizeYoutubeWithAI(text) {

  const HF_API_KEY = 'xxxxxxxxxxxxxxxxxxxx';
  const url = 'https://router.huggingface.co/hf-inference/models/sshleifer/distilbart-cnn-12-6';

  const payload = {
    inputs: text,
    parameters: {
      max_length: 120,
      min_length: 40,
      do_sample: false
    }
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + HF_API_KEY },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const res = UrlFetchApp.fetch(url, options);
  const raw = res.getContentText();

  if (raw.startsWith('<')) return '（要約失敗）';

  try {
    const data = JSON.parse(raw);
    return data[0]?.summary_text || '（要約失敗）';
  } catch {
    return '（要約失敗）';
  }
}


これでいい？　paranoiaは一旦消した
