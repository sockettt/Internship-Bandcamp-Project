import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import api from "../services/api";

function EditTrackPage() {

  const { trackId } =
    useParams();

  const navigate =
    useNavigate();

  const [formData,
    setFormData] =
    useState({
      title: "",
      description: "",
      genre: "",
      track_type:
        "single",
      visibility_status:
        "private",
    });

  const [coverArtwork,
    setCoverArtwork] =
    useState(null);

  const [coverPreview,
    setCoverPreview] =
    useState(null);

  useEffect(() => {

    fetchTrack();

  }, []);

  async function fetchTrack() {

    try {

      const token =
        localStorage.getItem(
          "accessToken"
        );

      const response =
        await api.get(
          `/music/tracks/${trackId}/`,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      setFormData({
        title:
          response.data.title,
        description:
          response.data.description ||
          "",
        genre:
          response.data.genre ||
          "",
        track_type:
          response.data.track_type ||
          "single",
        visibility_status:
          response.data.visibility_status,
      });

      if (
        response.data.cover_artwork
      ) {

        setCoverPreview(
          `http://127.0.0.1:8000${response.data.cover_artwork}`
        );

      }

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

      await api.patch(
        `/music/tracks/${trackId}/update/`,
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

    }
  }

  return (

    <div className="dashboard-page">

      <h1>
        Edit Track
      </h1>

      <form
        onSubmit={handleSubmit}
      >

        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={
            handleChange
          }
        />

        <textarea
          name="description"
          value={
            formData.description
          }
          onChange={
            handleChange
          }
        />

        <input
          type="text"
          name="genre"
          value={formData.genre}
          onChange={
            handleChange
          }
        />

        <select
          name="track_type"
          value={
            formData.track_type
          }
          onChange={
            handleChange
          }
        >

          <option value="single">
            Single
          </option>

          <option value="album_track">
            Album Track
          </option>

        </select>

        {

          formData.track_type ===
          "single" && (

            <div>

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

                  <img
                    src={
                      coverPreview
                    }
                    alt="Cover Preview"
                    style={{
                      width: "200px",
                      borderRadius:
                        "8px",
                      marginTop:
                        "10px",
                      display:
                        "block",
                    }}
                  />

                )

              }

            </div>

          )

        }

        <select
          name="visibility_status"
          value={
            formData.visibility_status
          }
          onChange={
            handleChange
          }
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

        <button
          type="submit"
        >
          Save Changes
        </button>

      </form>

    </div>
  );
}

export default EditTrackPage;