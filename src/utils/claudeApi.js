const CLAUDE_MODEL = 'claude-sonnet-4-6';

const buildPrompt = (data) => {
  const { posts, metrics, topPosts, bottomPosts, contentTypes, dayBreakdown, platform } = data;

  const topPostsSummary = topPosts.map((p) =>
    `- ${p.date.toLocaleDateString()}: ${p.engagementRate.toFixed(2)}% ER, Type: ${p.postType}${p.caption ? `, Caption: "${p.caption.substring(0, 80)}"` : ''}`
  ).join('\n');

  const bottomPostsSummary = bottomPosts.map((p) =>
    `- ${p.date.toLocaleDateString()}: ${p.engagementRate.toFixed(2)}% ER, Type: ${p.postType}${p.caption ? `, Caption: "${p.caption.substring(0, 80)}"` : ''}`
  ).join('\n');

  const ctSummary = Object.entries(contentTypes)
    .sort((a, b) => b[1].avgER - a[1].avgER)
    .map(([t, s]) => `- ${t}: avg ER ${s.avgER.toFixed(2)}% across ${s.count} posts`)
    .join('\n');

  const daySummary = [...dayBreakdown]
    .filter((d) => d.count > 0)
    .sort((a, b) => b.avgER - a.avgER)
    .slice(0, 4)
    .map((d) => `- ${d.day}: ${d.avgER.toFixed(2)}% avg ER (${d.count} posts)`)
    .join('\n');

  return `Analyze this creator's ${platform} performance data and provide targeted, specific insights.

ACCOUNT OVERVIEW:
- Platform: ${platform}
- Posts analyzed: ${posts.length} (${data.dateRange.start.toLocaleDateString()} – ${data.dateRange.end.toLocaleDateString()})
- Average engagement rate: ${metrics.avgEngagementRate.toFixed(2)}%
- Best content type: ${metrics.bestContentType}
- Peak engagement day: ${metrics.peakDay}
- Total likes: ${metrics.totalLikes.toLocaleString()}, Comments: ${metrics.totalComments.toLocaleString()}, Shares: ${metrics.totalShares.toLocaleString()}

TOP 3 PERFORMING POSTS:
${topPostsSummary}

BOTTOM 3 PERFORMING POSTS:
${bottomPostsSummary}

CONTENT TYPE BREAKDOWN:
${ctSummary}

BEST PERFORMING DAYS:
${daySummary}

Now provide:
1. TOP HOOKS: 3 specific hook formulas that match their best-performing content style. Write actual example hooks they can use verbatim, starting with a strong opener. Make them specific to what IS working in their data.
2. CONTENT RECOMMENDATIONS: 3 specific content ideas for next week. Each must include a concrete format, specific topic angle, and WHY it fits their audience based on the data.
3. ENGAGEMENT DIAGNOSIS: 2-3 sentences explaining exactly why their engagement varies. Reference specific numbers and patterns. Be direct.
4. POSTING STRATEGY: Exact best days and times with reasoning grounded in the data.
5. BIG INSIGHT: The single most important non-obvious observation about their content performance. Something they probably haven't noticed.

Respond ONLY with valid JSON (no markdown wrapping) using this exact structure:
{
  "hooks": ["hook 1", "hook 2", "hook 3"],
  "contentRecommendations": [
    {"format": "Reel", "topic": "...", "angle": "..."},
    {"format": "Carousel", "topic": "...", "angle": "..."},
    {"format": "Static", "topic": "...", "angle": "..."}
  ],
  "engagementDiagnosis": "...",
  "postingStrategy": "...",
  "bigInsight": "..."
}`;
};

export const callClaudeAPI = async (apiKey, data, platform) => {
  const prompt = buildPrompt({ ...data, platform });

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 2048,
      system: 'You are an expert social media strategist analyzing creator analytics data. Be specific, direct, and actionable. Never give generic advice. Always reference actual numbers from the data. Respond only with valid JSON, no markdown or prose outside the JSON object.',
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`API error ${response.status}: ${errorText.substring(0, 200)}`);
  }

  const result = await response.json();
  const text = result.content?.[0]?.text ?? '';

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found in API response');

  return JSON.parse(jsonMatch[0]);
};

export const getFallbackInsights = (data) => ({
  hooks: [
    `"I analyzed my last ${data?.metrics?.totalPosts || 90} posts and found one pattern that explains everything..."`,
    `"The content type that's secretly killing your engagement (hint: it's probably not what you think)"`,
    `"Why posting on ${data?.metrics?.peakDay || 'Tuesday'} changed my entire strategy — the data doesn't lie"`,
  ],
  contentRecommendations: [
    {
      format: data?.metrics?.bestContentType || 'Reel',
      topic: 'Behind-the-scenes process breakdown',
      angle: 'Show the unedited messy middle of creating your best-performing content type — authenticity drives 3x more saves than polished content',
    },
    {
      format: 'Carousel',
      topic: 'Data-backed tips in your niche',
      angle: 'Frame as "X things the algorithm won\'t tell you" — carousel saves signal the algorithm your content has repeat value',
    },
    {
      format: 'Static',
      topic: 'Contrarian take in your niche',
      angle: 'A hot take that your audience will debate in the comments — comment velocity in the first 30 minutes is your biggest ranking signal',
    },
  ],
  engagementDiagnosis: `Your engagement peaks consistently on ${data?.metrics?.peakDay || 'weekdays'} posts, suggesting your audience is most active during the work week. ${data?.metrics?.bestContentType || 'Video'} content drives significantly higher engagement than other formats. The gap between your top and bottom performers suggests caption strategy and posting timing are your highest-leverage levers.`,
  postingStrategy: `Based on your data, prioritize ${data?.metrics?.peakDay || 'Tuesday–Thursday'} for your highest-effort content. Post between 7–9 AM or 6–8 PM when scroll velocity is highest. Limit to 4–5 posts per week to maintain quality signal.`,
  bigInsight: `Your saves-to-likes ratio is a hidden strength — when people save your content they\'re telling the algorithm it has long-term value. Double down on educational or reference-style formats to amplify this signal and expand your reach to non-followers.`,
  isFallback: true,
});
