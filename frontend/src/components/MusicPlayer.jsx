import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Repeat,
  Repeat1,
  Shuffle,
  Music2,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useEffect,
} from "react";

import {
  usePlayer,
} from "../context/PlayerContext";

function MusicPlayer() {

  const navigate =
    useNavigate();

  const {

    currentTrack,

    nextTrack,
    previousTrack,

    repeatMode,
    cycleRepeatMode,

    shuffleEnabled,
    toggleShuffle,

    isPlaying,

    currentTime,
    duration,

    pauseTrack,
    resumeTrack,

    seekTo,

  } = usePlayer();

  useEffect(() => {

    function handleKeyDown(
      event
    ) {

      if (
        event.code !== "Space"
      ) {
        return;
      }

      const active =
        document.activeElement;

      const isTyping =

        active?.tagName ===
        "INPUT" ||

        active?.tagName ===
        "TEXTAREA" ||

        active?.isContentEditable;

      if (isTyping) {
        return;
      }

      event.preventDefault();

      if (isPlaying) {

        pauseTrack();

      }

      else {

        resumeTrack();

      }

    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );

    };

  }, [
    isPlaying,
    pauseTrack,
    resumeTrack,
  ]);

  if (!currentTrack) {
    return null;
  }
  const waveform =
    currentTrack.waveform_data || [];

  const progressPercent =
    duration
      ? (currentTime / duration) * 100
      : 0;

  const formatTime =
    (time) => {

      if (!time) {
        return "0:00";
      }

      const minutes =
        Math.floor(
          time / 60
        );

      const seconds =
        Math.floor(
          time % 60
        )
          .toString()
          .padStart(
            2,
            "0"
          );

      return `${minutes}:${seconds}`;

    };

  const titleLink =

    currentTrack.release_id

      ? `/releases/${currentTrack.release_id}`

      : `/tracks/${currentTrack.track_id}`;

  return (

    <div
      className="music-player"
      style={{
        cursor: "pointer",
      }}
      onClick={() => {

        if (
          currentTrack?.track_id
        ) {

          navigate(
            `/tracks/${currentTrack.track_id}`
          );

        }

      }}
    >

      {/* LEFT SIDE */}

      <div
        className="player-track-info"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          minWidth: "250px",
        }}
      >

        {currentTrack.display_artwork ? (

          <img
            src={
              `http://127.0.0.1:8000${currentTrack.display_artwork}`
            }
            alt={currentTrack.title}
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "8px",
              objectFit: "cover",
              flexShrink: 0,
            }}
          />

        ) : (

          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "8px",
              background:
                "#222",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexShrink: 0,
            }}
          >

            <Music2 size={24} />

          </div>

        )}

        <div>

          <Link
            to={titleLink}
            onClick={(e) =>
              e.stopPropagation()
            }
            style={{
              textDecoration:
                "none",
              color: "white",
            }}
          >

            <h3
              style={{
                margin: 0,
                marginBottom: "7px",
                cursor: "pointer",
              }}
            >

              {currentTrack.title}

            </h3>

          </Link>

          {currentTrack.artist_id ? (

            <Link
              to={`/artists/${currentTrack.artist_id}`}
              onClick={(e) =>
                e.stopPropagation()
              }
              style={{
                textDecoration:
                  "none",
                color:
                  "#b3b3b3",
              }}
            >
              <p
                style={{
                  margin: 0,
                  cursor: "pointer",
                }}
              >

                {currentTrack.artist_name
                  ? currentTrack.artist_name
                    .split(" ")
                    .map(
                      word =>
                        word.charAt(0).toUpperCase() +
                        word.slice(1)
                    )
                    .join(" ")
                  : "Unknown Artist"}

              </p>

            </Link>

          ) : (

            <p
              style={{
                margin: 0,
                color:
                  "#b3b3b3",
              }}
            >

              {currentTrack.artist_name
                ? currentTrack.artist_name
                  .split(" ")
                  .map(
                    word =>
                      word.charAt(0).toUpperCase() +
                      word.slice(1)
                  )
                  .join(" ")
                : "Unknown Artist"}

            </p>

          )}

        </div>

      </div>

      {/* CENTER */}

      <div
        className="player-center"
        onClick={(e) =>
          e.stopPropagation()
        }
      >

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >

          {/* SHUFFLE */}

          <button
            className="player-button"
            onClick={(e) => {

              e.stopPropagation();

              toggleShuffle();

            }}
            style={{
              opacity:
                shuffleEnabled
                  ? 1
                  : 0.5,
            }}
          >

            <Shuffle size={18} />

          </button>

          {/* PREVIOUS */}

          <button
            className="player-button"
            onClick={(e) => {

              e.stopPropagation();

              previousTrack();

            }}
          >

            <SkipBack
              size={20}
            />

          </button>

          {/* PLAY / PAUSE */}

          <button
            className="player-button"
            onClick={(e) => {

              e.stopPropagation();

              if (isPlaying) {

                pauseTrack();

              }

              else {

                resumeTrack();

              }

            }}
          >

            {isPlaying

              ? (
                <Pause
                  size={24}
                />
              )

              : (
                <Play
                  size={24}
                />
              )}

          </button>

          {/* NEXT */}

          <button
            className="player-button"
            onClick={(e) => {

              e.stopPropagation();

              nextTrack();

            }}
          >

            <SkipForward
              size={20}
            />

          </button>

          {/* REPEAT */}

          <button
            className="player-button"
            onClick={(e) => {

              e.stopPropagation();

              cycleRepeatMode();

            }}
            style={{
              opacity:
                repeatMode === "off"
                  ? 0.5
                  : 1,
            }}
          >

            {repeatMode === "one"

              ? (
                <Repeat1
                  size={18}
                />
              )

              : (
                <Repeat
                  size={18}
                />
              )}

          </button>

        </div>

        <div
          className="progress-container"
        >

          <span>

            {formatTime(
              currentTime
            )}

          </span>

          <input
            type="range"
            min="0"
            max={
              duration || 0
            }
            value={
              currentTime
            }
            onClick={(e) =>
              e.stopPropagation()
            }
            onChange={(e) =>
              seekTo(
                Number(
                  e.target.value
                )
              )
            }
            className="progress-bar"
          />

          <span>

            {formatTime(
              duration
            )}

          </span>

        </div>

      </div>

    </div>

  );

}

export default MusicPlayer;