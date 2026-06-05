const GENRES = [
  'pop', 'rock', 'hip-hop', 'jazz', 'classical', 'electronic', 'r-n-b', 'metal',
  'indie', 'latin', 'reggae', 'soul', 'funk', 'blues', 'country', 'punk', 'folk',
  'ambient', 'house', 'techno', 'drum-and-bass', 'alternative', 'grunge', 'psychedelic',
];

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function getTodaySeed(offset = 0) {
  const d = new Date();
  return (d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate() + offset) >>> 0;
}

export async function getAccessToken(clientId, clientSecret) {
  const credentials = btoa(`${clientId}:${clientSecret}`);
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${credentials}`,
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error('Credenciales inválidas. Revisa tu Client ID y Client Secret.');
  const data = await res.json();
  return data.access_token;
}

async function spotifyGet(token, url) {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (res.status === 401) throw new Error('Token expirado. Reconecta la app.');
  if (!res.ok) throw new Error(`Error Spotify API: ${res.status}`);
  return res.json();
}

export async function fetchDailyRecommendation(token, seedOffset = 0) {
  const rng = seededRandom(getTodaySeed(seedOffset));

  const genre = GENRES[Math.floor(rng() * GENRES.length)];
  const offset = Math.floor(rng() * 500);

  const searchData = await spotifyGet(
    token,
    `https://api.spotify.com/v1/search?q=genre:${encodeURIComponent(genre)}&type=artist&limit=50&offset=${offset}`
  );

  const artists = (searchData.artists?.items || []).filter(
    (a) => a.popularity > 10 && a.images?.length > 0
  );
  if (!artists.length) throw new Error('No se encontraron artistas. Intenta de nuevo.');

  const artist = artists[Math.floor(rng() * artists.length)];

  const albumsData = await spotifyGet(
    token,
    `https://api.spotify.com/v1/artists/${artist.id}/albums?include_groups=album&limit=50&market=ES`
  );

  const albums = (albumsData.items || []).filter((a) => a.images?.length > 0);
  if (!albums.length) throw new Error('Sin álbumes disponibles para este artista.');

  const album = albums[Math.floor(rng() * albums.length)];

  const tracksData = await spotifyGet(
    token,
    `https://api.spotify.com/v1/albums/${album.id}/tracks?limit=50&market=ES`
  );

  const tracks = tracksData.items || [];
  const withPreview = tracks.filter((t) => t.preview_url);
  const track = withPreview.length
    ? withPreview[Math.floor(rng() * withPreview.length)]
    : tracks[Math.floor(rng() * tracks.length)];

  return { artist, album, track, genre };
}