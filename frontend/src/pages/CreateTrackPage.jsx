import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";

function CreateTrackPage() {

  const navigate = useNavigate();

  const [formData, setFormData] =
    useState({
      title: "",
      description: "",
      genre: "",
      track_type: "single",
      visibility_status: "private",
    });

  const [audioFile, setAudioFile] =
    useState(null);

  const [coverArtwork,
    setCoverArtwork] =
    useState(null);

  const [coverPreview,
    setCoverPreview] =
    useState(null);

  const [error, setError] =
    useState("");

  function handleChange(e) {

    setFormData({
      ...formData,
      [e.target.name]:
        e.target.value,
    });

  }

  async function handleSubmit(e) {

    e.preventDefault();

    setError("");

    try {

      const token =
        localStorage.getItem(
          "accessToken"
        );

      const data =
        new FormData();

      data.append(
        "title",
        formData.title
      );

      data.append(
        "description",
        formData.description
      );

      data.append(
        "genre",
        formData.genre
      );

      data.append(
        "track_type",
        formData.track_type
      );

      data.append(
        "visibility_status",
        formData.visibility_status
      );

      data.append(
        "audio_file",
        audioFile
      );

      if (
        formData.track_type ===
        "single" &&
        coverArtwork
      ) {

        data.append(
          "cover_artwork",
          coverArtwork
        );

      }

      await api.post(
        "/music/tracks/create/",
        data,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
            "Content-Type":
              "multipart/form-data",
          },
        }
      );

      navigate(
        "/dashboard"
      );

    } catch (error) {

      console.error(error);

      setError(
        "Failed to upload track"
      );

    }

  }

  const labelStyle = {
    display: "inline-block",
    width: "180px",
    fontWeight: "600",
  };

  const inputStyle = {
    width: "300px",
  };

  return (

    <div
      className="create-track-page"
      style={{
        maxWidth: "900px",
      }}
    >

      <h1>
        Upload Track
      </h1>
      <br></br><br></br>

      <form
        onSubmit={handleSubmit}
        className="upload-form"
      >

        {/* TITLE */}

        <div
          style={{
            marginBottom: "25px",
          }}
        >

          <label
            style={labelStyle}
          >

            Name of Song:

          </label>

          <input
            type="text"
            name="title"
            placeholder="Title"
            value={formData.title}
            onChange={handleChange}
            required
            style={inputStyle}
          />

        </div>

        {/* DESCRIPTION */}

        <div
          style={{
            marginBottom: "25px",
          }}
        >

          <label
            style={labelStyle}
          >

            Description:

          </label>

          <textarea
            name="description"
            placeholder="Description"
            value={
              formData.description
            }
            onChange={handleChange}
            rows={3}
            style={{
              width: "300px",
            }}
          />

        </div>

        {/* GENRE */}

        <div
          style={{
            marginBottom: "25px",
          }}
        >

          <label
            style={labelStyle}
          >

            Genre:

          </label>

          <input
            type="text"
            name="genre"
            placeholder="Genre"
            value={formData.genre}
            onChange={handleChange}
            style={inputStyle}
          />

        </div>

        {/* TRACK TYPE */}

        <div
          style={{
            marginBottom: "25px",
          }}
        >

          <label
            style={labelStyle}
          >

            Track Type:

          </label>

          <select
            name="track_type"
            value={
              formData.track_type
            }
            onChange={handleChange}
          >

            <option value="single">
              Single
            </option>

            <option value="album_track">
              Album Track
            </option>

          </select>

        </div>

        {/* COVER ARTWORK */}

        {
          formData.track_type ===
          "single" && (

            <div
              style={{
                marginBottom: "25px",
              }}
            >

              <label
                style={labelStyle}
              >

                Cover Artwork:

              </label>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {

                  const file =
                    e.target.files[0];

                  setCoverArtwork(
                    file
                  );

                  if (file) {

                    setCoverPreview(
                      URL.createObjectURL(
                        file
                      )
                    );

                  }

                }}
              />

              {

                coverPreview && (

                  <div
                    style={{
                      marginTop: "15px",
                      marginLeft: "180px",
                    }}
                  >

                    <img
                      src={
                        coverPreview
                      }
                      alt="Cover Preview"
                      style={{
                        width: "220px",
                        borderRadius: "10px",
                        boxShadow:
                          "0 0 15px rgba(0,0,0,0.4)",
                      }}
                    />

                  </div>

                )

              }

            </div>

          )

        }

        {/* VISIBILITY */}

        <div
          style={{
            marginBottom: "25px",
          }}
        >

          <label
            style={labelStyle}
          >

            Visibility:

          </label>

          <select
            name="visibility_status"
            value={
              formData.visibility_status
            }
            onChange={handleChange}
          >

            <option value="private">
              Private
            </option>

            <option value="public">
              Public
            </option>

            <option value="unlisted">
              Unlisted
            </option>

          </select>

        </div>

        {/* AUDIO FILE */}

        <div
          style={{
            marginBottom: "25px",
          }}
        >

          <label
            style={labelStyle}
          >

            Track File:

          </label>

          <input
            type="file"
            accept="audio/*"
            onChange={(e) =>
              setAudioFile(
                e.target.files[0]
              )
            }
            required
          />

        </div>

        {error && (

          <p
            style={{
              color: "red",
              marginBottom: "20px",
            }}
          >

            {error}

          </p>

        )}

        <button
          type="submit"
        >

          Upload Track

        </button>

      </form>

    </div>

  );

}

export default CreateTrackPage;