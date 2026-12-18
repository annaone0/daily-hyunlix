(() => {
  const root = document.querySelector('#dance-gallery');
  if (!root) return;
  const post = (author, id) => `https://x.com/${author}/status/${id}`;
  const reel = code => `https://www.instagram.com/reel/${code}/`;
  const groups = [
    ['More Duets', [
      ['Duet Clip 1', post('hyunjinpost', '1615185022016974848')],
      ['Duet Clip 2', post('hyunlixsources', '1578428597840547840')],
      ['Duet Clip 3', post('stayspedia_id', '1500371432789852164')],
    ]],
    ['Official Challenges', [
      ['2026.08.25', reel('DcdDE3ITt5S')], ['2026.06.24', reel('DZ9MowmTlgt')],
      ['2025.12.23', reel('DSmTRxFASfu')],
      ['2025.04.14', 'https://www.tiktok.com/@straykids_japan/video/7493075774774316295'],
      ['2025.04.12', reel('DIVX_c1BMJJ')], ['2025.04.12 · Outtakes', reel('DIVYmSeh_xf')],
      ['2025.02.22 · Igloo', reel('DGXUAfJhlnm')], ['2024.11.30', reel('DC_Vn1Oh35R')],
      ['2023.11.19', reel('Czbf1p0hEr8')], ['2021.08.24', reel('CS8KhHzFrHD')],
    ]],
    ['TikTok Live & Challenges', [
      ['2022.07.10 · POP! ①', post('hyunlixsources', '1546038841085251584')],
      ['2022.07.10 · POP! ②', post('hyunlixsources', '1546038541674856449')],
      ['Jiggle Jiggle ①', post('hyunjinpost', '1537442936387907584')],
      ['Jiggle Jiggle ②', post('hyunlixsources', '1537549439254110209')],
    ]],
    ['Fan Meetings & Collaborations', [
      ['2024.03.29 · Baggy Jeans ①', post('ld320915hf', '1773683104164561226')],
      ['2024.03.29 · Baggy Jeans ②', post('in2128j', '1773673606192476505')],
      ['2024.03.29 · Baggy Jeans ③', post('skzseungmin22', '1773673642389278912')],
      ['2024.12.13 · Dance with FLO', post('flo_official', '1867494679652315571')],
      ['2025.02.15 · Igloo ①', post('fuzzcat', '1890699140885070334')],
      ['2025.02.15 · Igloo ②', post('lfy0915', '1890698526981575140')],
      ['2025.02.14 · Kissing You', post('kpop_tang', '1890357362382299599')],
    ]],
  ];
  const clips = groups.flatMap(([, items]) => items);
  const categories = root.querySelector('.dance-categories');
  const clipList = root.querySelector('.dance-clips');
  const player = root.querySelector('.dance-player');
  const stage = root.querySelector('.dance-stage');
  const source = root.querySelector('.dance-original');
  const status = root.querySelector('.dance-status');
  let index = 0;
  let widget;
  let tiktokFrame;

  let activeGroup = -1;
  const categoryButtons = groups.map(([label, items], groupIndex) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dance-category';
    button.setAttribute('aria-expanded', 'false');
    const name = document.createElement('strong');
    name.textContent = label;
    const count = document.createElement('span');
    count.textContent = `${items.length} videos`;
    button.append(name, count);
    button.addEventListener('click', () => {
      const open = activeGroup !== groupIndex;
      activeGroup = open ? groupIndex : -1;
      categoryButtons.forEach((card, i) => card.setAttribute('aria-expanded', String(open && i === groupIndex)));
      clipList.replaceChildren();
      if (!open) return;
      for (const clip of items) {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.textContent = clip[0];
        tile.addEventListener('click', () => show(clips.indexOf(clip)));
        clipList.append(tile);
      }
      clipList.animate([{ transform: 'perspective(700px) rotateX(-65deg)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 280 });
    });
    categories.append(button);
    return button;
  });

  function loadX() {
    if (window.twttr?.widgets) return Promise.resolve(window.twttr.widgets);
    if (!widget) widget = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://platform.twitter.com/widgets.js';
      script.async = true;
      script.onload = () => window.twttr?.widgets ? resolve(window.twttr.widgets) : reject();
      script.onerror = reject;
      document.head.append(script);
    });
    return widget;
  }

  function show(next) {
    index = (next + clips.length) % clips.length;
    const [title, url] = clips[index];
    const link = new URL(url);
    const holder = document.createElement('div');
    stage.replaceChildren(holder);
    tiktokFrame = null;
    player.hidden = false;
    source.href = url;
    status.textContent = `${index + 1} / ${clips.length} · ${title}`;
    const fallback = () => {
      holder.textContent = 'Select “Watch original” to view the clip.';
    };
    if (link.hostname === 'x.com') {
      loadX().then(widgets => {
        if (holder.isConnected) return widgets.createTweet(link.pathname.split('/').pop(), holder, { conversation: 'none', dnt: true });
      }).then(embed => { if (holder.isConnected && !embed) fallback(); }).catch(fallback);
    } else if (link.hostname === 'www.instagram.com') {
      const frame = document.createElement('iframe');
      frame.src = url + 'embed/';
      frame.title = `Instagram · ${title}`;
      frame.allowFullscreen = true;
      holder.append(frame);
    } else {
      tiktokFrame = document.createElement('iframe');
      tiktokFrame.src = `https://www.tiktok.com/player/v1/${link.pathname.split('/').pop()}?autoplay=1&muted=1&loop=0`;
      tiktokFrame.title = `TikTok · ${title}`;
      tiktokFrame.allow = 'autoplay; fullscreen';
      tiktokFrame.allowFullscreen = true;
      holder.append(tiktokFrame);
    }
  }

  window.addEventListener('message', event => {
    if (event.origin === 'https://www.tiktok.com' && tiktokFrame && event.source === tiktokFrame.contentWindow
      && event.data?.['x-tiktok-player'] === true && event.data.type === 'onStateChange' && event.data.value === 0) {
      show(index + 1);
    }
  });
  root.querySelector('[data-dance-close]').addEventListener('click', () => {
    stage.replaceChildren();
    tiktokFrame = null;
    player.hidden = true;
    (clipList.querySelector('button') || categoryButtons[0]).focus();
  });
})();
