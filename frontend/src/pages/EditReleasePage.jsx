import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import api from "../services/api";

function EditReleasePage() {

  const { releaseId } =
    useParams();

  const navigate =
    useNavigate();

  const [genres,
    setGenres] =
    useState([]);

  const [coverArtwork,
    setCoverArtwork] =
    useState(null);

  const [formData,
    setFormData] =
    useState({
      title: "",
      description: "",
      genre: "",
      release_type:
        "album",
      visibility_status:
        "draft",
    });

  useEffect(() => {

    fetchRelease();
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

  async function fetchRelease() {

    try {

      const response =
        await api.get(
          "/music/releases/"
        );

      const release =
        response.data.find(
          r =>
            r.release_id ===
            releaseId
        );

      if (!release) {
        return;
      }

      setFormData({
        title:
          release.title,
        description:
          release.description ||
          "",
        genre:
          release.genre ||
          "",
        release_type:
          release.release_type,
        visibility_status:
          release.visibility_status,
      });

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
        "release_type",
        formData.release_type
      );

      data.append(
        "visibility_status",
        formData.visibility_status
      );

      if (
        coverArtwork
      ) {

        data.append(
          "cover_artwork",
          coverArtwork
        );

      }

      await api.put(
        `/music/releases/${releaseId}/update/`,
        data,
        {
          headers: {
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

      alert(
        "Failed to update release"
      );
    }
  }

  return (

    <div className="dashboard-page">

      <h1>
        Edit Release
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
          placeholder="Title"
        />

        <textarea
          name="description"
          value={
            formData.description
          }
          onChange={
            handleChange
          }
          placeholder="Description"
        />

        <select
          name="genre"
          value={
            formData.genre
          }
          onChange={
            handleChange
          }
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

        <select
          name="release_type"
          value={
            formData.release_type
          }
          onChange={
            handleChange
          }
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

        <select
          name="visibility_status"
          value={
            formData.visibility_status
          }
          onChange={
            handleChange
          }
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

        <div
          style={{
            marginTop: "10px",
          }}
        >

          <label>
            Change Cover Artwork:
          </label>

          <br />

          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setCoverArtwork(
                e.target.files[0]
              )
            }
          />

        </div>

        <button
          type="submit"
          style={{
            marginTop: "15px",
          }}
        >
          Save Changes
        </button>

      </form>

    </div>
  );
}

export default EditReleasePage;