const INSTAGRAM_POST_TYPES = ['Reel', 'Carousel', 'Static', 'Reel', 'Reel', 'Carousel'];

const CAPTION_SNIPPETS = [
  'POV: you finally figured out the algorithm',
  'Things nobody tells you about growing on Instagram',
  'Day in my life as a content creator (honest edition)',
  'How I got 10k followers without posting every day',
  'The reel format that tripled my saves this month',
  'Stop doing this if you want more reach',
  'My content schedule and why it actually works',
  'Rating every trending audio from this week',
  'Unpacking my content strategy for Q4',
  'What I learned from 90 days of consistent posting',
  'Here\'s why your engagement dropped (and how to fix it)',
  'The exact hook formula I use for every reel',
  'Collab content vs solo — the data surprised me',
  'Posting at 6am changed everything',
  'Behind the scenes of a 100k view reel',
];

const seededRandom = (seed) => {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
};

export const generateSampleData = (platform = 'instagram') => {
  const posts = [];
  const now = new Date();
  const start = new Date(now);
  start.setDate(start.getDate() - 89);

  for (let i = 0; i < 90; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    const dow = date.getDay();
    const seed = i * 17 + 3;

    // Engagement patterns: peaks Tue/Wed/Thu, lows Mon/Sat
    const dayMultiplier = [0.75, 1.25, 1.4, 1.3, 1.1, 0.85, 0.9][dow];

    // Hour pattern: peak 7-9am and 6-9pm
    const peakHours = [7, 8, 18, 19, 20];
    const hour = peakHours[Math.floor(seededRandom(seed) * peakHours.length)];

    const postType = INSTAGRAM_POST_TYPES[i % INSTAGRAM_POST_TYPES.length];
    const typeMultiplier = postType === 'Reel' ? 1.35 : postType === 'Carousel' ? 1.15 : 0.85;

    const baseReach = 2800 + seededRandom(seed + 1) * 4200;
    const reach = Math.floor(baseReach * dayMultiplier * typeMultiplier);
    const impressions = Math.floor(reach * (1.3 + seededRandom(seed + 2) * 0.4));

    // Engagement rate 2.5% - 8.5% with variance
    const baseER = 0.04 + seededRandom(seed + 3) * 0.04;
    const er = baseER * dayMultiplier * typeMultiplier;

    const likes = Math.floor(reach * er * 0.65);
    const comments = Math.floor(reach * er * 0.08);
    const shares = Math.floor(reach * er * 0.06);
    const saves = Math.floor(reach * er * 0.21);
    const profileVisits = Math.floor(reach * 0.04 * seededRandom(seed + 4));

    const isoDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const caption = CAPTION_SNIPPETS[i % CAPTION_SNIPPETS.length];

    if (platform === 'instagram') {
      posts.push({
        Date: `${isoDate} ${String(hour).padStart(2, '0')}:00`,
        Impressions: impressions,
        Reach: reach,
        Likes: likes,
        Comments: comments,
        Shares: shares,
        Saves: saves,
        'Profile Visits': profileVisits,
        'Post Type': postType,
        Caption: caption,
      });
    } else {
      const views = Math.floor(baseReach * 1.8 * dayMultiplier * typeMultiplier);
      const watchTime = Math.floor(views * (12 + seededRandom(seed + 5) * 18));
      const watchPct = 35 + seededRandom(seed + 6) * 45;

      posts.push({
        Date: `${isoDate} ${String(hour).padStart(2, '0')}:00`,
        'Video Views': views,
        Likes: Math.floor(views * er * 0.7),
        Comments: Math.floor(views * er * 0.09),
        Shares: Math.floor(views * er * 0.1),
        'Watch Time': watchTime,
        'Average Watch Percentage': Math.round(watchPct * 10) / 10,
      });
    }
  }

  const csvRows = [Object.keys(posts[0]).join(',')];
  posts.forEach((row) => {
    csvRows.push(Object.values(row).map(v => `"${v}"`).join(','));
  });
  const csvString = csvRows.join('\n');

  return new File([csvString], `sample_${platform}_analytics.csv`, { type: 'text/csv' });
};
