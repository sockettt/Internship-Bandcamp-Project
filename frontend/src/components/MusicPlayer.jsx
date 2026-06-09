import {
  Pause,
  Play,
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

      } else {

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

  const formatTime = (
    time
  ) => {

    if (!time) {
      return "0:00";
    }

    const minutes =
      Math.floor(time / 60);

    const seconds =
      Math.floor(time % 60)
        .toString()
        .padStart(2, "0");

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

      <div
        className="player-track-info"
      >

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
              cursor: "pointer",
            }}
          >

            {currentTrack.title}

          </h3>

        </Link>

        <br />

        {currentTrack.artist_id ? (

          <Link
            to={`/artists/${currentTrack.artist_id}`}
            onClick={(e) =>
              e.stopPropagation()
            }
            style={{
              textDecoration:
                "none",
              color: "#b3b3b3",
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

          <p>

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

      <div
        className="player-center"
        onClick={(e) =>
          e.stopPropagation()
        }
      >

        <button
          className="player-button"
          onClick={(e) => {

            e.stopPropagation();

            if (isPlaying) {

              pauseTrack();

            } else {

              resumeTrack();

            }

          }}
        >

          {isPlaying

            ? <Pause size={24} />

            : <Play size={24} />

          }

        </button>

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
            max={duration || 0}
            value={currentTime}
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