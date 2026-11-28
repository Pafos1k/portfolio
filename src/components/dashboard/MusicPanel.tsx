import { useRef, useState } from "react";
const trackId = "6VehXaOKqK4mzqTu7MTogd";
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2,"0")}`;
export function MusicPanel() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(false);
  const [error, setError] = useState("");
  const toggle = async () => {
    if (!audio.current) return;
    if (!audio.current.paused) audio.current.pause();
    else { try { if (audio.current.ended) audio.current.currentTime = 0; await audio.current.play(); setError(""); } catch { setError("Playback could not start. Please try again."); } }
  };
  const seek = (value: number) => { if (audio.current) { audio.current.currentTime = Math.max(0,Math.min(duration,value)); setTime(audio.current.currentTime); } };
  return <section className="dash-glass dash-music" aria-label="Music — Бит шатает голову by Хаски">
    <div className="dash-music-heading"><span>ON REPEAT</span><a href={`https://open.spotify.com/track/${trackId}`} target="_blank" rel="noopener noreferrer" aria-label="Open Бит шатает голову by Хаски on Spotify"><img src="/assets/toolbox/spotify.svg" width="20" height="20" alt=""/><span>Spotify</span></a></div>
    <audio ref={audio} src="/audio/bit-shataet-golovu.mp3" preload="metadata" loop={loop} muted={muted} onLoadedMetadata={e=>setDuration(e.currentTarget.duration)} onTimeUpdate={e=>setTime(e.currentTarget.currentTime)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onError={()=>setError("Audio is unavailable.")}/>
    <div className="music-track"><img className="music-cover" src="/assets/dashboard/song-cover.png" alt="Бит шатает голову cover"/><div className="music-track-content"><strong>Бит шатает голову</strong><span className="music-artist">Хаски · Husky</span><input aria-label="Seek track" type="range" min="0" max={duration || 1} step="0.1" value={time} disabled={!duration} onChange={e=>seek(Number(e.target.value))}/><div className="music-times"><span>{clock(time)}</span><span>{clock(duration)}</span></div></div></div>
    <div className="music-controls"><button type="button" onClick={()=>setLoop(!loop)} aria-label="Repeat track" aria-pressed={loop}>↻</button><button type="button" onClick={()=>seek(time-10)} aria-label="Rewind 10 seconds">−10</button><button type="button" className="music-play" onClick={toggle} aria-label={playing ? "Pause track" : "Play track"}><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">{playing ? <path d="M6 5h4v14H6zm8 0h4v14h-4z"/> : <path d="M8 5v14l11-7z"/>}</svg></button><button type="button" onClick={()=>seek(time+10)} aria-label="Forward 10 seconds">+10</button><button type="button" onClick={()=>setMuted(!muted)} aria-label={muted ? "Unmute track" : "Mute track"} aria-pressed={muted}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/>{muted ? <path d="m16 9 5 6m0-6-5 6"/> : <path d="M16 8q5 4 0 8m3-11q8 7 0 14"/>}</svg></button></div>
    {error && <p className="music-error" role="status">{error}</p>}
  </section>;
}
