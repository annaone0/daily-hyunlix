"""Build English pages from the Traditional Chinese site and shared media."""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parent

HOME = {
    '感謝<a href="https://www.threads.com/@sandwich320_915_208" target="_blank" rel="noopener noreferrer">三明治醬</a>整理':
        'Thanks to <a href="https://www.threads.com/@sandwich320_915_208" target="_blank" rel="noopener noreferrer">Sandwich-chan</a> for compiling these clips.',
    '網站主題導覽':'Main navigation', '跳至主要內容':'Skip to content',
    '辰菲檔案 · 聖誕小卡':'Hyunjin & Felix · Christmas Photocards',
    '辰菲檔案':'Profiles', '辰菲熱度':'Fan Stats', '聖誕應援':'Christmas Event',
    '心動占卜':'Heart Oracle', '糖點磚牆':'Video Wall', '糖點圖書館':'Hyunlix Library',
    '代言合作':'Brand Partnerships', '世界巡演':'World Tour', '近期新聞':'Recent News',
    '辰菲聖誕季':'Hyunlix Christmas Season',
    '黃鉉辰 🥟🥝 × 李龍馥 🐤🍓':'Hyunjin 🥟🥝 × Felix 🐤🍓',
    '每日嗑辰菲 有益身心健康 ♡':'A little Hyunlix every day ♡',
    '日本迷你專輯《SUIATSU》· 2026.11.25 發行':'Japanese mini album SUIATSU · Released November 25, 2026',
    '官方專頁':'Official website', '黃鉉辰':'Hwang Hyunjin', '李龍馥':'Lee Felix',
    '的聖誕小卡':' Christmas photocard',
    '這個聖誕':'This Christmas', '高濃度糖漿爆發的十二月來了':'December is here, and it’s sweeter than ever.',
    '一起迎向屬於本教的Sugar high!':'Come share the sugar high with us!',
    '愛豆咖啡 · IDOL coffee':'IDOL Coffee', '台北市中山區中山北路一段33巷16號':'No. 16, Lane 33, Section 1, Zhongshan North Road, Zhongshan District, Taipei',
    '預約已截止':'Reservations closed', '查看表單資訊':'View reservation details',
    '預約已於 2026/11/09 23:59 截止，謝謝你的支持。':'Reservations closed on November 9, 2026 at 11:59 p.m. Taiwan time. Thank you for your support!',
    '來現場，一起過個辰菲聖誕 ♡':'Come celebrate a Hyunlix Christmas with us ♡',
    '歡迎大家到現場拍照、玩一番賞，也一起參與互動，把今天的心動和幸福帶回家。':'Take photos, try the prize draw, and take home a little Christmas joy.',
    '應援禮包提醒：':'Fan gift packs: ',
    '禮包會先為已預約的朋友保留；現場可領取的數量有限，可能提早發完。':'Reserved guests have priority. A limited number of packs will be available for walk-ins while supplies last.',
    '距離活動開始倒數':'Countdown to the Christmas event', '距離活動開始':'Until the event begins',
    '2026/12/19（六）11:00 · 台灣時間':'Saturday, December 19, 2026 · 11:00 a.m. Taiwan time',
    '現場一番賞':'On-site Prize Draw',
    '100 元一抽，94 抽驚喜與 Last One 加碼。一起拆開聖誕的好運氣。':'NT$100 per draw. There are 94 draws and a bonus prize for the last ticket.',
    '開啟一番賞':'Open the draw (Chinese)', '辰菲心動占卜':'Hyunlix Heart Oracle',
    '敬請期待。2026/12/19 11:00（台灣時間）正式開放。':'Opens December 19, 2026 at 11:00 a.m. Taiwan time.',
    '九道提問，約兩分鐘。跟著直覺，收下今天的辰菲心動訊息。':'Nine questions, about two minutes. Follow your intuition and find your Hyunlix reading.',
    '查看開放時間':'View opening time', '開始占卜':'Take the quiz',
    '一起聽辰菲':'Listen Along', '按下播放，讓音樂陪你逛展。':'Press play for a soundtrack to your visit.',
    '在 Spotify 開啟歌單':'Open the playlist on Spotify',
    '入場時段與應援辦法以預約表單為準。':'See the reservation form for admission times and event details. ',
    '地圖導航':'Directions', '店家 IG':'Café Instagram', '活動最新消息':'Event updates',
    '我說辰菲最甜你說YES':'I say Hyunlix is the sweetest. You say YES!',
    '辰菲．雙人舞':'Hyunlix Dance Duets', '如夢似幻．品味家產共舞的每一個時刻':'A little dream come true. Enjoy every moment they dance together.',
    '收起播放器':'Close player', '看原片':'Watch original',
    '從練習生時期到 2026 · 10 個篇章、21 支影片':'From their trainee days to 2026 · 10 chapters, 21 videos',
    '進入糖點圖書館':'Enter the Hyunlix Library',
    '💞 辰菲相片牆 ・ HYUNLIX MOMENTS':'💞 Hyunlix Photobook',
    '每一個時空，我都愛你':'I love you in every timeline.',
    '代言與品牌合作紀錄 ・ ENDORSEMENTS':'Brand Partnerships',
    'VIDEO / 辰菲 · TWO KIDS ROOM':'VIDEO / HYUNLIX · TWO KIDS ROOM',
    '從亞洲，到世界。':'From Asia to the World',
    '北美、歐洲與英國新場次，一次收好。切換地區，在地圖上找到下一場見面。':'Browse announced dates in Asia, North America, Europe and the UK. Switch regions to find a stop on the map.',
    '正在載入已公布場次…':'Loading announced tour dates…',
    '近三個月消息':'Recent News (Chinese)', 'Threads 應援入口':'Fan Support on Threads',
    '加入社群':'Join the LINE community', '一起嗑辰菲 ♡':'Enjoy Hyunlix Together ♡',
    '查核':'checked', '前往 IG':'Open Instagram', '約 ':'Approx. ',
    '活動開始！':'The event has started!',
    "['天','時','分','秒']":"['d','h','m','s']",
    '辰菲小卡 ':'Hyunlix photocard ',
    '其他雙人舞':'More Duets', '雙人舞片段':'Duet Clip',
    '官方 Challenge':'Official Challenges', 'TikTok Live 與 Challenge':'TikTok Live & Challenges',
    'Fan Meeting 與合作舞台':'Fan Meetings & Collaborations', 'NG 版':'Outtakes',
    '支影片':'videos', '請點「看原片」觀看這支影片。':'Select “Watch original” to view the clip.',
    '按「播放全部」，開始放映':'Select Play all to start.',
    '暫停全部影像':'Pause all videos', '播放全部影像':'Play all videos',
    '暫停全部':'Pause all', '播放全部':'Play all', '全螢幕觀看':'Full screen', '離開全螢幕':'Exit full screen',
    '此瀏覽器暫時無法開啟全螢幕':'Full screen is unavailable in this browser.',
    '10 件影像・載入中':'Loading 10 videos', '放映暫停・10 件影像':'Paused · 10 videos',
    '10 件影像・靜音循環':'10 videos · muted loops',
    ' 件放映中・':' playing · ', ' 件請至原片觀看':' available via original links',
    '靜音循環':'muted loops', '這件影像暫時無法放映，請點「原片」觀看。':'This clip is unavailable here. Use the original link to watch it.',
    '播放':'Play', '暫停':'Pause', '影像 ':' video ', '>原片<':'>Original<',
}

LIBRARY = {
    '繪師：Jay':'Illustration by Jay',
    '糖點圖書館':'Hyunlix Library', '篇章索引':'Chapter Index',
    '回到 Daily Hyunlix':'Back to Daily Hyunlix',
    '從練習生時期到 2026，把每一段心動收進書頁。':'From their trainee days to 2026, a collection of moments that made our hearts flutter.',
    '10 個篇章 · 21 支影片':'10 chapters · 21 videos', '翻開糖點筆記':'Open the scrapbook',
    '淡藍雛菊與雙人水彩插畫':'Watercolor illustration of the duo with pale blue daisies',
    '按年份，重溫每一段心動':'Browse favorite moments by year',
    '練習生':'Trainee days', '初見':'First Meeting', '出道戰 · 失而復得':'The Debut Show and a Reunion',
    '團隊困境 · 少年期':'Growing Pains', '少年期':'The Early Years',
    '冷戰期':'The Quiet Era', '雛菊與露餡畫':'Daisies and a Telling Painting',
    '作夢都想穿越回去的年':'The Year I’d Go Back To',
    '紀錄片、快剪與前夜':'Documentaries, Edits and “The Eve”',
    '甜到深處便是刀':'Sweet and Bittersweet',
    '續約成功，正式入教':'Renewals and a New STAY',
    '2026 糖點總複習':'2026 Highlights',
    '2026 穩穩幸福的辰菲～聖誕快樂！':'A Happy 2026 with Hyunlix. Merry Christmas!',
    '到八月為止的合輯。今年是辰菲教豐盛的一年，是辰菲愛我們的一年！':'Highlights through August. We were spoiled with so many Hyunlix moments this year!',
    '東蛋辰菲背後抱':'The Tokyo Dome Back Hug',
    '絕對值得載入史冊的東蛋辰菲背後抱，黃鉉辰終於勇敢了一回！':'A Tokyo Dome back hug for the history books. Hyunjin finally went for it!',
    '鉉辰的細胞 · SKZ Code':'Hyunjin’s Cells · SKZ Code',
    '最喜歡重複觀賞的鉉辰的細胞 SKZ Code，掌管幸福的細胞當然是永福寶貝！':'An SKZ Code favorite I keep rewatching. Of course Felix is Hyunjin’s happiness cell!',
    '辰菲雙人 Reels':'Hyunlix Duet Reels',
    '久違的辰菲雙人Reels 是TIKTOK上情侶流行的Challenge 本教年中慶!':'A long-awaited Hyunlix duet Reel, taking on a challenge popular with couples on TikTok. Our midyear celebration!',
}

NEWS_EN = [
    'BBQ announced a second round of limited Felix merchandise, scheduled to become available in the BBQ app on December 7.',
    'Hanbok Wave revealed an editorial featuring Felix and five hanbok designers. Exhibitions were announced for Seoul, New York, Paris, Milan, Tokyo, Jakarta and Rio de Janeiro from November 30. A fashion film was released November 27.',
    'GUESS’s THE WINTER pop-up brought Hyunjin’s campaign and the winter collection to B1F at Lotte World Mall in Seoul from November 23 to December 6. GUESS released a video on November 25.',
    'Dior named Hyunjin a fashion and beauty ambassador, covering Dior Beauty and the fashion collections under Jonathan Anderson.',
    'Hyunjin fronts GUESS Holiday 2026. The 1990s-inspired campaign uses double exposures and collages to showcase denim, outerwear and layers. Campaign images debuted November 18, followed by the global collection on November 20.',
    'Felix, BABYMONSTER and footballer Jeong Seung-won appear in adidas FW26’s LIFE IN PROGRESS winter campaign. The revolving-door visuals pair winter layers with the idea of always moving forward.',
    'North American, European and UK dates were announced for RUN IT 2027. Official listings showed 26 shows across 21 cities as of November 20, including additional shows in Chicago, Paris, London, Munich and Arnhem.',
    'The title track from Stray Kids’ fourth Japanese mini album, SUIATSU, arrived November 9 at midnight Japan time. Sony also launched a song-sharing promotion and album preorders.',
    'SBS confirmed that Stray Kids will perform December 25 at KINTEX in Ilsan for the 30th anniversary Gayo Daejeon. The event runs December 24–25.',
    'Stray Kids appeared in DICON’s D’FESTA THE ORIGIN, a special edition for Dispatch’s 15th anniversary. It features individual covers, handwritten messages and black-and-white portraits.',
    'Hyunjin flew to Japan via Gimpo Airport. StarNews published photos from his departure.',
    'A closer look at Hyunjin’s Paris Fashion Week airport outfit, including Dior Ribbon retro sneakers and ribbon detailing.',
    'Hyunjin and Felix’s individual SUIATSU covers were revealed ahead of the November 25 release.',
    'Felix attended the October 9–11 Singapore Grand Prix as a Scuderia Ferrari guest and appeared with Lewis Hamilton at Ferrari Night. This was an event appearance.',
    'Felix attended Louis Vuitton’s Spring/Summer 2027 womenswear show in Paris as a brand ambassador, where Nicolas Ghesquière presented his new collection. Louis Vuitton shared event coverage on October 8.',
    'Felix headed to Paris for Louis Vuitton’s Spring/Summer 2027 womenswear show. His airport outfit and travel bag with a plush charm drew attention.',
    'W Korea broke down Hyunjin’s makeup for Dior Summer 2027, including his luminous base and deep rosewood lips. The article appeared October 3. The show took place September 29.',
    'Hyunjin attended the Dior Summer 2027 womenswear show during Paris Fashion Week. Photo agencies and fashion outlets shared his look and footage from the event.',
    'HERA and global brand ambassador Felix launched the Still Glowing campaign, with new visuals and a film for the Reflection Skin Glow line.',
    'For his birthday, Felix donated a total of ₩300 million: ₩100 million each to Seoul National University Children’s Hospital and Samsung Medical Center, and ₩50 million each to UNICEF Korea and Books International.',
    'Global ambassador Hyunjin stars in GUESS Fall 2026. Vintage denim and American Western styling evoke the brand’s California roots.',
]


def translate(html, strings):
    for key in sorted(strings, key=len, reverse=True):
        html = html.replace(key, strings[key])
    return html.replace('lang="zh-Hant"', 'lang="en"', 1)


def add_switch(html, anchor, link):
    assert anchor in html
    return html.replace(anchor, link + anchor, 1)


def language_switch(chinese, english, active):
    def option(code, label, url):
        if code == active:
            return f'<span lang="{code}" aria-current="page">{label}</span>'
        return f'<a href="{url}" lang="{code}" hreflang="{code}">{label}</a>'
    label = 'Language' if active == 'en' else '語言切換'
    return (
        f'<nav class="language-switch" aria-label="{label}"><div class="language-switch__options">'
        + option('zh-Hant', '繁中', chinese) + option('en', 'EN', english)
        + '</div></nav>'
    )


def without_switch(html, legacy):
    html = html.replace(legacy, '')
    return re.sub(r'<nav class="language-switch"[^>]*>.*?</nav>\s*', '', html, flags=re.S)


def with_switch(html, control, library=False):
    if './language-switch.css' not in html:
        html = add_switch(html, '</head>', '<link rel="stylesheet" href="./language-switch.css?v=1">\n')
    if library:
        anchor = '<main>'
    else:
        anchor = '<nav class="site-nav"'
    return add_switch(html, anchor, control + '\n')


def main():
    home = without_switch((ROOT / 'index.html').read_text(encoding='utf-8'), '<a class="site-language" href="./en.html" lang="en" hreflang="en">EN</a>')
    library = without_switch((ROOT / 'sweet-library.html').read_text(encoding='utf-8'), '<a href="./sweet-library-en.html" lang="en" hreflang="en">EN</a>')
    extra = dict(line.split('|', 1) for line in (ROOT / 'english-copy.txt').read_text(encoding='utf-8').splitlines() if line)
    HOME.update(extra)
    HOME.update({
        '近期新聞':'Recent News', '近三個月消息':'Recent News',
        '糖點磚牆播放與檢視':'Video playback controls',
        '<span>天</span>':'<span>d</span>', '<span>時</span>':'<span>h</span>', '<span>分</span>':'<span>m</span>',
        '本頁由人工查證後更新，非即時抓取。近三個月消息涵蓋 2026/09/02–12/02，優先採品牌、主辦與官方公告，並附中、英、韓等原始來源；活動日期與報導日期不同時另行註明。':
            'This page is manually researched. News covers September 2 to December 2, 2026, and links to original sources. Event dates are distinguished from publication dates where they differ.',
        'GUESS Korea 公告':'GUESS Korea announcement', 'TVBS・繁中':'TVBS · Traditional Chinese',
        '品牌新聞稿':'brand press release', 'Sony Music 日本官方':'Sony Music Japan',
        '#SBS歌謠大戰':'#SBSGayoDaejeon', '#公益':'#Charity',
        "'天'":"'d'", "'時'":"'h'", "'分'":"'m'", "'秒'":"'s'",
    })
    LIBRARY.update(extra)
    LIBRARY.update({'糖點圖書館篇章':'Hyunlix Library chapters','糖點圖書館年份':'Browse chapters by year',
                    '辰菲糖點圖書館':'Hyunlix Library','綻放老師版':'Zhanfang’s Edit','如果水老師版':'Ruguoshui’s Edit','章魚老師版':'Zhangyu’s Edit'})
    news_start = home.index('const NEWS = ')
    news_end = home.index('\n];', news_start)
    news = json.loads(home[news_start + len('const NEWS = '):news_end] + '\n]')
    assert len(news) == len(NEWS_EN)
    for article, translation in zip(news, NEWS_EN):
        article['t'] = translation
    localized_home = home[:news_start] + 'const NEWS = ' + json.dumps(news, ensure_ascii=False, indent=2) + home[news_end+2:]
    en_home = with_switch(translate(localized_home, HOME), language_switch('./', './en.html', 'en'))
    en_home = en_home.replace('href="./sweet-library.html"', 'href="./sweet-library-en.html"')
    en_home = en_home.replace('href="./heart-flutter.html"', 'href="./heart-flutter.html?lang=en"')
    for name in ('sweet-wall', 'dance-gallery', 'daily-tour'):
        source = (ROOT / f'{name}.js').read_text(encoding='utf-8')
        if name == 'daily-tour':
            source = source.replace("stop.city+' '+stop.cityEn", "stop.cityEn").replace("stop.city)", "stop.cityEn)").replace("' 場'", "' shows'")
            source = source.replace('tour-data.json','tour-data-en.json')
        (ROOT / f'{name}-en.js').write_text(translate(source, HOME), encoding='utf-8')
        en_home = en_home.replace(f'src="./{name}.js', f'src="./{name}-en.js')
    tour = json.loads((ROOT / 'assets/tour-data.json').read_text(encoding='utf8'))
    countries = dict(zip('日本 香港 台灣 泰國 新加坡 美國 加拿大 法國 英國 德國 奧地利 西班牙 荷蘭 義大利'.split(), ['Japan','Hong Kong','Taiwan','Thailand','Singapore','United States','Canada','France','United Kingdom','Germany','Austria','Spain','Netherlands','Italy']))
    for stop in tour['stops']:
        stop['country'] = countries[stop['country']]
        stop['city'] = stop['cityEn']
        stop['venue'] = stop['venue'].replace('台北大巨蛋 ', '')
    (ROOT / 'assets/tour-data-en.json').write_text(json.dumps(tour, ensure_ascii=False), encoding='utf8')

    en_library = translate(library, LIBRARY)
    en_library = en_library.replace('href="./#sweet-library"', 'href="./en.html#sweet-library"')
    en_library = with_switch(en_library, language_switch('./sweet-library.html', './sweet-library-en.html', 'en'), library=True)
    en_library = re.sub(r'(\d+) 部影片', lambda m: m[1] + (' video' if m[1] == '1' else ' videos'), en_library)
    en_library = re.sub(r'(?<=<h4>)[^<]*[\u3400-\u9fff][^<]*(?=</h4>)', 'Featured clip', en_library)
    en_library = re.sub(r'(?<=>)在 ([^<]+?) 看原片 ↗(?=<)', r'Watch on \1 ↗', en_library)
    en_library = re.sub(r'(?<=class="sweet-original">)[^<]+', 'Watch original ↗', en_library)
    en_library = re.sub(r'(<p class="sweet-last-note">).*?(</p>)', r'\1Save your favorites to revisit later.\2', en_library, flags=re.S)
    en_library = en_library.replace('點選各影片下方的原片連結，即可前往原平台觀看。', 'Use the links below each clip to watch it on the original platform.')
    en_library = en_library.replace('aria-label="Hyunlix Library年份"', 'aria-label="Browse chapters by year"')
    assert en_library.count('data-sweet-src=') == library.count('data-sweet-src=')
    (ROOT / 'en.html').write_text(en_home, encoding='utf-8')
    (ROOT / 'sweet-library-en.html').write_text(en_library, encoding='utf-8')
    (ROOT / 'index.html').write_text(with_switch(home, language_switch('./', './en.html', 'zh-Hant')), encoding='utf-8')
    (ROOT / 'sweet-library.html').write_text(with_switch(library, language_switch('./sweet-library.html', './sweet-library-en.html', 'zh-Hant'), library=True), encoding='utf-8')


if __name__ == '__main__':
    main()
