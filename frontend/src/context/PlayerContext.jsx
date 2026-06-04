import {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
} from "react";

const PlayerContext = createContext();

export function PlayerProvider({ children }) {

  const audioRef = useRef(new Audio());

  const [currentTrack, setCurrentTrack] =
    useState(null);

  const [isPlaying, setIsPlaying] =
    useState(false);

  const [currentTime, setCurrentTime] =
    useState(0);

  const [duration, setDuration] =
    useState(0);

  useEffect(() => {

    const audio = audioRef.current;

    const updateTime = () => {
      setCurrentTime(audio.currentTime);
    };

    const updateDuration = () => {
      setDuration(audio.duration || 0);
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    audio.addEventListener(
      "timeupdate",
      updateTime
    );

    audio.addEventListener(
      "loadedmetadata",
      updateDuration
    );

    audio.addEventListener(
      "ended",
      handleEnded
    );

    // EARPHONE / LOCKSCREEN CONTROLS
    if ("mediaSession" in navigator) {

      navigator.mediaSession.setActionHandler(
        "play",
        async () => {
          await audio.play();
          setIsPlaying(true);
        }
      );

      navigator.mediaSession.setActionHandler(
        "pause",
        () => {
          audio.pause();
          setIsPlaying(false);
        }
      );
    }

    return () => {

      audio.removeEventListener(
        "timeupdate",
        updateTime
      );

      audio.removeEventListener(
        "loadedmetadata",
        updateDuration
      );

      audio.removeEventListener(
        "ended",
        handleEnded
      );
    };

  }, []);

  // PLAY TRACK FROM CARD
  const playTrack = async (track) => {

    if (!track) return;

    const audio = audioRef.current;

    const streamUrl =
      `http://127.0.0.1:8000/api/music/tracks/${track.track_id}/stream/`;

    // SAME TRACK CLICKED AGAIN
    // RESTART SONG
    if (
      currentTrack?.track_id ===
      track.track_id
    ) {

      audio.currentTime = 0;

      await audio.play();

      setIsPlaying(true);

      return;
    }

    // NEW TRACK
    audio.src = streamUrl;

    audio.currentTime = 0;

    setCurrentTrack(track);

    await audio.play();

    setIsPlaying(true);

    // LOCKSCREEN / HEADSET INFO
    if ("mediaSession" in navigator) {

      navigator.mediaSession.metadata =
        new MediaMetadata({
          title: track.title,
          artist:
            track.artist_name ||
            "Unknown Artist",
          album: "Bandcamp Clone",
        });
    }
  };

  // PAUSE BUTTON
  const pauseTrack = () => {

    audioRef.current.pause();

    setIsPlaying(false);
  };

  // RESUME BUTTON
  const resumeTrack = async () => {

    await audioRef.current.play();

    setIsPlaying(true);
  };

  // SEEK BAR
  const seekTo = (time) => {

    audioRef.current.currentTime = time;

    setCurrentTime(time);
  };

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        playTrack,
        pauseTrack,
        resumeTrack,
        seekTo,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}