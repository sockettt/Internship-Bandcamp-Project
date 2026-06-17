import {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

const PlayerContext = createContext();

export function PlayerProvider({
  children,
}) {

  const navigate =
    useNavigate();

  const audioRef =
    useRef(new Audio());

  const [
    currentTrack,
    setCurrentTrack,
  ] = useState(null);

  const [
    queue,
    setQueue,
  ] = useState([]);

  const [
    shuffledQueue,
    setShuffledQueue,
  ] = useState([]);

  const [
    currentIndex,
    setCurrentIndex,
  ] = useState(-1);

  const [
    isPlaying,
    setIsPlaying,
  ] = useState(false);

  const [
    currentTime,
    setCurrentTime,
  ] = useState(0);

  const [
    duration,
    setDuration,
  ] = useState(0);

  const [
    liveFrequencyData,
    setLiveFrequencyData,
  ] = useState([]);

  const [
    repeatMode,
    setRepeatMode,
  ] = useState("off");

  const [
    shuffleEnabled,
    setShuffleEnabled,
  ] = useState(false);

  // =====================
  // PLAY TRACK
  // =====================

  const playTrack = async (
    track
  ) => {

    if (!track) {
      return;
    }

    const audio =
      audioRef.current;
    
    

    const streamUrl =
      `http://127.0.0.1:8000/api/music/tracks/${track.track_id}/stream/`;

    if (
      currentTrack?.track_id ===
      track.track_id
    ) {

      audio.currentTime = 0;

      await audio.play();

      setIsPlaying(true);

      return;

    }

    audio.src =
      streamUrl;

    audio.currentTime = 0;

    setCurrentTrack(
      track
    );

    await audio.play();

    setIsPlaying(true);

    if (
      "mediaSession" in
      navigator
    ) {

      navigator.mediaSession.metadata =
        new MediaMetadata({

          title:
            track.title,

          artist:
            track.artist_name ||
            "Unknown Artist",

          album:
            "Bandcamp Clone",

        });

    }

  };

  // =====================
  // PLAY QUEUE
  // =====================

  const playQueue =
    async (
      tracks,
      startIndex = 0
    ) => {

      setQueue(
        tracks
      );

      setCurrentIndex(
        startIndex
      );

      await playTrack(
        tracks[
        startIndex
        ]
      );

    };

  // =====================
  // NEXT TRACK
  // =====================

  const nextTrack =
    async () => {

      const activeQueue =

        shuffleEnabled

          ? shuffledQueue

          : queue;

      if (
        activeQueue.length === 0
      ) {
        return;
      }

      // END OF SHUFFLED QUEUE

      if (
        currentIndex >=
        activeQueue.length - 1
      ) {

        if (
          shuffleEnabled
        ) {

          const lastTrackId =

            activeQueue[
              activeQueue.length - 1
            ].track_id;

          const nextShuffle =

            createShuffledQueue(

              queue,

              activeQueue[0]
                .track_id,

              lastTrackId

            );

          setShuffledQueue(
            nextShuffle
          );

          setCurrentIndex(
            0
          );

          await playTrack(
            nextShuffle[0]
          );

          navigate(
            `/tracks/${nextShuffle[0].track_id}`
          );

          return;

        }

        setCurrentIndex(
          0
        );

        await playTrack(
          queue[0]
        );

        navigate(
          `/tracks/${queue[0].track_id}`
        );

        return;

      }

      const nextIndex =
        currentIndex + 1;

      setCurrentIndex(
        nextIndex
      );

      await playTrack(
        activeQueue[
        nextIndex
        ]
      );

      navigate(
        `/tracks/${activeQueue[nextIndex].track_id}`
      );

    };

  // =====================
  // PREVIOUS TRACK
  // =====================

  const previousTrack =
    async () => {

      const activeQueue =

        shuffleEnabled

          ? shuffledQueue

          : queue;

      if (
        activeQueue.length === 0
      ) {
        return;
      }

      if (
        currentIndex <= 0
      ) {

        const lastIndex =

          activeQueue.length - 1;

        setCurrentIndex(
          lastIndex
        );

        await playTrack(
          activeQueue[
          lastIndex
          ]
        );

        navigate(
          `/tracks/${activeQueue[lastIndex].track_id}`
        );

        return;

      }

      const previousIndex =

        currentIndex - 1;

      setCurrentIndex(
        previousIndex
      );

      await playTrack(
        activeQueue[
        previousIndex
        ]
      );

      navigate(
        `/tracks/${activeQueue[previousIndex].track_id}`
      );

    };

  // =====================
  // REPEAT
  // =====================

  const cycleRepeatMode =
    () => {

      if (
        repeatMode ===
        "off"
      ) {

        setRepeatMode(
          "one"
        );

      }

      else if (
        repeatMode ===
        "one"
      ) {

        setRepeatMode(
          "all"
        );

      }

      else {

        setRepeatMode(
          "off"
        );

      }

    };

  // =====================
  // SHUFFLE
  // =====================

  function createShuffledQueue(
    tracks,
    currentTrackId,
    previousLastTrackId = null
  ) {

    const currentTrack =
      tracks.find(
        track =>
          track.track_id ===
          currentTrackId
      );

    const remainingTracks =
      tracks.filter(
        track =>
          track.track_id !==
          currentTrackId
      );

    for (
      let i =
        remainingTracks.length - 1;
      i > 0;
      i--
    ) {

      const j =
        Math.floor(
          Math.random() *
          (i + 1)
        );

      [
        remainingTracks[i],
        remainingTracks[j],
      ] = [
          remainingTracks[j],
          remainingTracks[i],
        ];

    }

    let newQueue = [

      currentTrack,

      ...remainingTracks,

    ];

    if (
      previousLastTrackId &&
      newQueue[0]?.track_id ===
      previousLastTrackId
    ) {

      const swapIndex =
        newQueue.findIndex(
          track =>
            track.track_id !==
            previousLastTrackId
        );

      if (
        swapIndex > 0
      ) {

        [
          newQueue[0],
          newQueue[swapIndex],
        ] = [
            newQueue[swapIndex],
            newQueue[0],
          ];

      }

    }

    return newQueue;

  }

  const toggleShuffle =
    () => {

      const newValue =
        !shuffleEnabled;

      setShuffleEnabled(
        newValue
      );

      if (
        newValue &&
        queue.length > 0 &&
        currentTrack
      ) {

        const newQueue =
          createShuffledQueue(

            queue,

            currentTrack.track_id

          );

        setShuffledQueue(
          newQueue
        );

        setCurrentIndex(
          0
        );

      }

    };

  // =====================
  // AUDIO EVENTS
  // =====================

  useEffect(() => {

    const audio =
      audioRef.current;

    const updateTime =
      () => {

        setCurrentTime(
          audio.currentTime
        );

      };

    const updateDuration =
      () => {

        setDuration(
          audio.duration || 0
        );

      };

    audio.addEventListener(
      "timeupdate",
      updateTime
    );

    audio.addEventListener(
      "loadedmetadata",
      updateDuration
    );

    if (
      "mediaSession" in
      navigator
    ) {

      navigator.mediaSession.setActionHandler(
        "play",
        async () => {

          await audio.play();

          setIsPlaying(
            true
          );

        }
      );

      navigator.mediaSession.setActionHandler(
        "pause",
        () => {

          audio.pause();

          setIsPlaying(
            false
          );

        }
      );

      navigator.mediaSession.setActionHandler(
        "nexttrack",
        nextTrack
      );

      navigator.mediaSession.setActionHandler(
        "previoustrack",
        previousTrack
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

    };

  }, []);

  // =====================
  // SONG ENDED
  // =====================

  useEffect(() => {

    const audio =
      audioRef.current;

    async function handleEnded() {

      const activeQueue =

        shuffleEnabled

          ? shuffledQueue

          : queue;

      if (
        repeatMode === "one"
      ) {

        audio.currentTime = 0;

        await audio.play();

        return;

      }

      if (
        currentIndex <
        activeQueue.length - 1
      ) {

        await nextTrack();

        return;

      }

      if (
        repeatMode === "all" &&
        activeQueue.length > 0
      ) {

        await nextTrack();

        return;

      }

      setIsPlaying(false);

    }

    audio.addEventListener(
      "ended",
      handleEnded
    );

    return () => {

      audio.removeEventListener(
        "ended",
        handleEnded
      );

    };

  }, [
    currentIndex,
    queue,
    shuffledQueue,
    shuffleEnabled,
    repeatMode,
  ]);

  // =====================
  // CONTROLS
  // =====================

  const pauseTrack =
    () => {

      audioRef.current.pause();

      setIsPlaying(
        false
      );

    };

  const resumeTrack =
    async () => {

      await audioRef.current.play();

      setIsPlaying(
        true
      );

    };

  const seekTo =
    (time) => {

      audioRef.current.currentTime =
        time;

      setCurrentTime(
        time
      );

    };

  return (

    <PlayerContext.Provider
      value={{

        currentTrack,

        queue,
        currentIndex,

        isPlaying,

        currentTime,
        duration,

        liveFrequencyData,

        repeatMode,
        cycleRepeatMode,

        shuffleEnabled,
        toggleShuffle,

        playTrack,
        playQueue,

        nextTrack,
        previousTrack,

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

  return useContext(
    PlayerContext
  );
}