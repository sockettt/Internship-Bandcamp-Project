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
      visibility_status:
        "private",
    });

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
        visibility_status:
          response.data.visibility_status,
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
        "visibility_status",
        formData.visibility_status
      );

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

      <br></br>

      <form
        onSubmit={handleSubmit}
      >

        Name:

        <input
          type="text"
          name="title"
          size="25"
          value={formData.title}
          onChange={
            handleChange
          }
        />

        <br></br>
        <br></br>

        Description:

        <textarea
          name="description"
          value={
            formData.description
          }
          onChange={
            handleChange
          }
        />

        <br></br>
        <br></br>

        Genre:

        <input
          type="text"
          name="genre"
          value={formData.genre}
          onChange={
            handleChange
          }
        />

        <br></br>
        <br></br>

        Visibility:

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

        <br></br>
        <br></br>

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