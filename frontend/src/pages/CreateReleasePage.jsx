import {
  useState,
  useEffect,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import api from "../services/api";

function CreateReleasePage() {

  const navigate =
    useNavigate();

  const [genres,
    setGenres] =
    useState([]);

  const [formData,
    setFormData] =
    useState({
      title: "",
      description: "",
      release_type: "album",
      visibility_status: "draft",
      genre: "",
    });

  const [coverArtwork,
    setCoverArtwork] =
    useState(null);

  const [coverPreview,
    setCoverPreview] =
    useState(null);

  const [error,
    setError] =
    useState("");

  useEffect(() => {

    fetchGenres();

  }, []);

  async function fetchGenres() {

    try {

      const response =
        await api.get(
          "/music/genres/"
        );

      setGenres(
        response.data
      );

    } catch (error) {

      console.error(error);

    }

  }

  function handleChange(e) {

    setFormData({
      ...formData,
      [e.target.name]:
        e.target.value,
    });

  }

  async function handleSubmit(e) {

    e.preventDefault();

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
        "release_type",
        formData.release_type
      );

      data.append(
        "visibility_status",
        formData.visibility_status
      );

      if (
        formData.genre
      ) {

        data.append(
          "genre",
          formData.genre
        );

      }

      if (
        coverArtwork
      ) {

        data.append(
          "cover_artwork",
          coverArtwork
        );

      }

      const response =
        await api.post(
          "/music/releases/create/",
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
        `/dashboard/releases/${response.data.release.release_id}`
      );

    } catch (error) {

      console.error(error);

      setError(
        "Failed to create release"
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
      className="create-release-page"
      style={{
        maxWidth: "900px",
      }}
    >

      <h1>
        Create Release
      </h1>

      <br />

      <form
        onSubmit={handleSubmit}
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

            Release Name:

          </label>

          <input
            type="text"
            name="title"
            placeholder="Release Title"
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

        {/* RELEASE TYPE */}

        <div
          style={{
            marginBottom: "25px",
          }}
        >

          <label
            style={labelStyle}
          >

            Release Type:

          </label>

          <select
            name="release_type"
            value={
              formData.release_type
            }
            onChange={handleChange}
          >

            <option value="album">
              Album
            </option>

            <option value="ep">
              EP
            </option>

            <option value="single">
              Single
            </option>

          </select>

        </div>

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

            <option value="draft">
              Draft
            </option>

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

          <select
            name="genre"
            value={
              formData.genre
            }
            onChange={handleChange}
          >

            <option value="">
              Select Genre
            </option>

            {genres.map(
              genre => (

                <option
                  key={
                    genre.genre_id
                  }
                  value={
                    genre.genre_id
                  }
                >

                  {genre.name}

                </option>

              )
            )}

          </select>

        </div>

        {/* COVER ARTWORK */}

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

        {/* ERROR */}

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

        {/* SUBMIT */}

        <button
          type="submit"
        >

          Create Release

        </button>

      </form>

    </div>

  );

}

export default CreateReleasePage;