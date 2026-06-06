import {
  useState
} from "react";

import {
  useNavigate,
  useParams
} from "react-router-dom";

import api from "../services/api";

function CreateReleaseTrackPage() {

  const navigate =
    useNavigate();

  const { releaseId } =
    useParams();

  const [title,
    setTitle] =
    useState("");

  const [description,
    setDescription] =
    useState("");

  const [genre,
    setGenre] =
    useState("");

  const [trackNumber,
    setTrackNumber] =
    useState("");

  const [audioFile,
    setAudioFile] =
    useState(null);

  const [error,
    setError] =
    useState("");

  async function uploadTrack() {

    if (
      !title ||
      !trackNumber ||
      !audioFile
    ) {

      setError(
        "Title, track number and audio file are required."
      );

      return;
    }

    try {

      const formData =
        new FormData();

      formData.append(
        "title",
        title
      );

      formData.append(
        "description",
        description
      );

      formData.append(
        "genre",
        genre
      );

      formData.append(
        "track_number",
        trackNumber
      );

      formData.append(
        "audio_file",
        audioFile
      );

      await api.post(
        `/music/releases/${releaseId}/tracks/create/`,
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      navigate(
        `/dashboard/releases/${releaseId}`
      );

    } catch (error) {

      console.error(error);

      setError(
        error?.response?.data?.error ||
        "Failed to upload track"
      );

    }

  }

  return (

    <div
      style={{
        maxWidth: "700px",
      }}
    >

      <h1>
        Add Track
      </h1>

      <br />
      <br />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "15px",
        }}
      >

        <input
          type="text"
          placeholder="Track Title"
          value={title}
          onChange={(e) =>
            setTitle(
              e.target.value
            )
          }
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) =>
            setDescription(
              e.target.value
            )
          }
          rows={4}
        />

        <input
          type="text"
          placeholder="Genre"
          value={genre}
          onChange={(e) =>
            setGenre(
              e.target.value
            )
          }
        />

        <input
          type="number"
          placeholder="Track Number"
          value={trackNumber}
          onChange={(e) =>
            setTrackNumber(
              e.target.value
            )
          }
        />

        <input
          type="file"
          accept="audio/*"
          onChange={(e) =>
            setAudioFile(
              e.target.files[0]
            )
          }
        />

        {error && (

          <p
            style={{
              color: "red",
            }}
          >

            {error}

          </p>

        )}

        <button
          onClick={uploadTrack}
        >

          Upload Track

        </button>

      </div>

    </div>

  );

}

export default CreateReleaseTrackPage;