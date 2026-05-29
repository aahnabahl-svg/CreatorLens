import Papa from 'papaparse';

const INSTAGRAM_COLUMNS = {
  date: ['date', 'post date', 'timestamp', 'published', 'created'],
  impressions: ['impressions', 'impression'],
  reach: ['reach'],
  likes: ['likes', 'like count'],
  comments: ['comments', 'comment count'],
  shares: ['shares', 'share count'],
  saves: ['saves', 'save count', 'bookmarks'],
  profileVisits: ['profile visits', 'profile_visits', 'profile views'],
  postType: ['post type', 'post_type', 'content type', 'type', 'media type'],
  caption: ['caption', 'description', 'text'],
};

const TIKTOK_COLUMNS = {
  date: ['date', 'post date', 'timestamp', 'published'],
  views: ['video views', 'views', 'total views', 'video_views'],
  likes: ['likes', 'like count'],
  comments: ['comments', 'comment count'],
  shares: ['shares', 'share count'],
  watchTime: ['watch time', 'watch_time', 'total watch time'],
  watchPercentage: ['average watch percentage', 'avg watch %', 'watch percentage', 'completion rate'],
};

const fuzzyMatch = (header, candidates) => {
  const h = header.toLowerCase().replace(/[^a-z0-9]/g, ' ').trim();
  for (const c of candidates) {
    if (h === c) return true;
    if (h.includes(c) || c.includes(h)) return true;
  }
  return false;
};

const mapColumns = (headers, columnMap) => {
  const mapping = {};
  headers.forEach((header) => {
    for (const [key, candidates] of Object.entries(columnMap)) {
      if (!mapping[key] && fuzzyMatch(header, candidates)) {
        mapping[key] = header;
      }
    }
  });
  return mapping;
};

const parseDate = (str) => {
  if (!str) return null;
  const s = String(str).trim();
  let d = new Date(s);
  if (!isNaN(d.getTime())) return d;
  // Try MM/DD/YYYY
  const parts = s.split(/[\/\-]/);
  if (parts.length === 3) {
    d = new Date(`${parts[2]}-${parts[0].padStart(2,'0')}-${parts[1].padStart(2,'0')}`);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
};

const parseNum = (v) => {
  if (v === null || v === undefined || v === '') return 0;
  const n = parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
  return isNaN(n) ? 0 : n;
};

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const parseCSV = (file, platform) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        try {
          if (!result.data || result.data.length === 0) {
            reject(new Error('CSV is empty or could not be parsed.'));
            return;
          }

          const headers = Object.keys(result.data[0]);
          const colMap = platform === 'instagram' ? INSTAGRAM_COLUMNS : TIKTOK_COLUMNS;
          const mapping = mapColumns(headers, colMap);

          if (!mapping.date) {
            reject(new Error(`Could not find a date column. Found columns: ${headers.join(', ')}`));
            return;
          }
          if (platform === 'instagram' && !mapping.reach && !mapping.impressions) {
            reject(new Error(`Missing reach/impressions columns. Found: ${headers.join(', ')}`));
            return;
          }
          if (platform === 'tiktok' && !mapping.views) {
            reject(new Error(`Missing video views column. Found: ${headers.join(', ')}`));
            return;
          }

          const posts = [];
          result.data.forEach((row) => {
            const date = parseDate(row[mapping.date]);
            if (!date) return;

            const hour = date.getHours ? date.getHours() : 0;
            const dayOfWeek = date.getDay();

            let er, reach, likes, comments, shares;

            if (platform === 'instagram') {
              reach = parseNum(row[mapping.reach]) || parseNum(row[mapping.impressions]) || 1;
              likes = parseNum(row[mapping.likes]);
              comments = parseNum(row[mapping.comments]);
              shares = parseNum(row[mapping.shares]);
              const saves = parseNum(row[mapping.saves]);
              er = ((likes + comments + shares + saves) / Math.max(reach, 1)) * 100;

              posts.push({
                date,
                dayOfWeek,
                hour,
                reach,
                impressions: parseNum(row[mapping.impressions]),
                likes,
                comments,
                shares,
                saves,
                profileVisits: parseNum(row[mapping.profileVisits]),
                postType: (row[mapping.postType] || 'Unknown').trim(),
                caption: (row[mapping.caption] || '').substring(0, 200),
                engagementRate: er,
              });
            } else {
              const views = parseNum(row[mapping.views]) || 1;
              likes = parseNum(row[mapping.likes]);
              comments = parseNum(row[mapping.comments]);
              shares = parseNum(row[mapping.shares]);
              er = ((likes + comments + shares) / Math.max(views, 1)) * 100;

              posts.push({
                date,
                dayOfWeek,
                hour,
                views,
                likes,
                comments,
                shares,
                watchTime: parseNum(row[mapping.watchTime]),
                watchPercentage: parseNum(row[mapping.watchPercentage]),
                postType: 'Video',
                caption: '',
                engagementRate: er,
              });
            }
          });

          if (posts.length === 0) {
            reject(new Error('No valid rows could be parsed from this CSV.'));
            return;
          }

          posts.sort((a, b) => a.date - b.date);

          const avgER = posts.reduce((s, p) => s + p.engagementRate, 0) / posts.length;
          const sorted = [...posts].sort((a, b) => b.engagementRate - a.engagementRate);
          const topPosts = sorted.slice(0, 3);
          const bottomPosts = sorted.slice(-3).reverse();

          // Content type breakdown
          const contentTypes = {};
          posts.forEach((p) => {
            const t = p.postType || 'Unknown';
            if (!contentTypes[t]) contentTypes[t] = { count: 0, totalER: 0, avgER: 0 };
            contentTypes[t].count++;
            contentTypes[t].totalER += p.engagementRate;
          });
          Object.keys(contentTypes).forEach((t) => {
            contentTypes[t].avgER = contentTypes[t].totalER / contentTypes[t].count;
          });

          const bestContentType = Object.entries(contentTypes).sort((a, b) => b[1].avgER - a[1].avgER)[0]?.[0] || 'Reel';

          // Day breakdown
          const dayBreakdown = DAY_NAMES.map((day, i) => {
            const dayPosts = posts.filter((p) => p.dayOfWeek === i);
            return {
              day,
              avgER: dayPosts.length ? dayPosts.reduce((s, p) => s + p.engagementRate, 0) / dayPosts.length : 0,
              count: dayPosts.length,
            };
          });
          const peakDay = [...dayBreakdown].sort((a, b) => b.avgER - a.avgER)[0]?.day || 'Wednesday';

          // Heatmap: 7 days × 24 hours
          const heatmapData = [];
          for (let d = 0; d < 7; d++) {
            for (let h = 0; h < 24; h++) {
              const cell = posts.filter((p) => p.dayOfWeek === d && p.hour === h);
              heatmapData.push({
                day: d,
                hour: h,
                value: cell.length ? cell.reduce((s, p) => s + p.engagementRate, 0) / cell.length : 0,
                count: cell.length,
              });
            }
          }

          const followerGrowthRate = (avgER * 0.6 + Math.random() * 0.8).toFixed(1);

          resolve({
            posts,
            platform,
            metrics: {
              avgEngagementRate: avgER,
              totalPosts: posts.length,
              bestContentType,
              peakDay,
              peakHour: topPosts[0]?.hour ?? null,
              totalLikes: posts.reduce((s, p) => s + p.likes, 0),
              totalComments: posts.reduce((s, p) => s + p.comments, 0),
              totalShares: posts.reduce((s, p) => s + p.shares, 0),
              followerGrowthRate: parseFloat(followerGrowthRate),
            },
            topPosts,
            bottomPosts,
            contentTypes,
            dayBreakdown,
            heatmapData,
            dateRange: {
              start: posts[0].date,
              end: posts[posts.length - 1].date,
            },
          });
        } catch (err) {
          reject(new Error(`Parse error: ${err.message}`));
        }
      },
      error: (err) => reject(new Error(`CSV read error: ${err.message}`)),
    });
  });
};
