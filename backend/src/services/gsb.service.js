import axios from 'axios';

export async function gsbCheck(url) {
  const apiKey = process.env.GSB_API_KEY;
  if (!apiKey) return { matches: [] };
  const body = {
    client: { clientId: 'link-watch', clientVersion: '0.1' },
    threatInfo: {
      threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE', 'POTENTIALLY_HARMFUL_APPLICATION'],
      platformTypes: ['ANY_PLATFORM'],
      threatEntryTypes: ['URL'],
      threatEntries: [{ url }],
    },
  };
  const { data } = await axios.post(
    `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`,
    body,
    { timeout: 8000 }
  );
  if (!data || !data.matches) return { matches: [] };
  return { matches: [...new Set(data.matches.map(m => m.threatType))] };
}
