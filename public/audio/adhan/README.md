# Self-Hosted Muadhin Adhan Audio Assets

Place verified, loudness-normalized MP3 files here using these exact filenames:

| Muadhin | Standard Adhan (`Dhuhr / Asr / Maghrib / Isha`) | Fajr Adhan (*Al-Tathwib*) |
| :--- | :--- | :--- |
| **Sheikh Ali Ahmad Mulla (Makkah)** | `makkah-mulla.mp3` | `makkah-mulla-fajr.mp3` |
| **Sheikh Essam Bukhari (Madinah)** | `madinah-bukhari.mp3` | `madinah-bukhari-fajr.mp3` |
| **Sheikh Naji Qazzaz (Al-Aqsa)** | `aqsa-qazzaz.mp3` | *(falls back to standard)* |
| **Sheikh Mishary Rashid Alafasy** | `alafasy.mp3` | `alafasy-fajr.mp3` |
| **Sheikh Nasser Al-Qatami** | `qatami.mp3` | *(falls back to standard)* |

## Recommended Encoding Spec
- **Format:** MP3 (`audio/mpeg`), `44.1 kHz`, `64–96 kbps` (keeps each file ~1.2–2.0 MB for instant mobile playback)
- **Loudness:** Normalize to `-16 LUFS` so switching Muadhins never causes volume jumps
- **Routing & Caching:** Already excluded from SPA rewrites and served with `Cache-Control: public, max-age=31536000, immutable` in both `vercel.json` and `docker/nginx.conf`
