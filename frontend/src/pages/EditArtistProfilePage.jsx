import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import api from "../services/api";

function EditArtistProfilePage() {

  const navigate =
    useNavigate();

  const [formData,
    setFormData] =
    useState({
        artist_name: "",
        bio: "",
        instagram: "",
        youtube: "",
        spotify: "",
        website: "",
    });

  const [profileImage,
    setProfileImage] =
    useState(null);

  const [preview,
    setPreview] =
    useState(null);

  const [loading,
    setLoading] =
    useState(true);

  const [error,
    setError] =
    useState("");

  useEffect(() => {

    fetchProfile();

  }, []);

  async function fetchProfile() {

    try {

      const token =
        localStorage.getItem(
          "accessToken"
        );

      const response =
        await api.get(
          "/accounts/artist-profile/me/",
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );

      setFormData({
        artist_name:
            response.data.artist_name,

        bio:
            response.data.bio || "",

        instagram:
            response.data.social_links
            ?.instagram || "",

        youtube:
            response.data.social_links
            ?.youtube || "",

        spotify:
            response.data.social_links
            ?.spotify || "",

        website:
            response.data.social_links
            ?.website || "",
      });

      if (
        response.data.profile_image
      ) {

        setPreview(
          `http://127.0.0.1:8000${response.data.profile_image}`
        );

      }

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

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
        "artist_name",
        formData.artist_name
      );

      data.append(
        "bio",
        formData.bio
      );
      data.append(
        "social_links",
        JSON.stringify({
            instagram:
            formData.instagram,

            youtube:
            formData.youtube,

            spotify:
            formData.spotify,

            website:
            formData.website,
        })
        );

      if (
        profileImage
      ) {

        data.append(
          "profile_image",
          profileImage
        );

      }

      await api.patch(
        "/accounts/artist-profile/update/",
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
        "Failed to update profile"
      );

    }
  }

  if (loading) {

    return (
      <h2>
        Loading...
      </h2>
    );

  }

  return (

    <div className="create-track-page">

      <h1>
        Edit Profile
      </h1>

      <br />
      <br />

      <form
        onSubmit={handleSubmit}
        className="upload-form"
      >

        Artist Name:

        <input
          type="text"
          name="artist_name"
          value={
            formData.artist_name
          }
          onChange={
            handleChange
          }
          style={{
            marginLeft: "10px",
          }}
        />

        <br />
        <br />

        Bio:

        <textarea
          name="bio"
          value={
            formData.bio
          }
          onChange={
            handleChange
          }
          style={{
            marginLeft: "10px",
          }}
        />

        <br />
        <br />

        Instagram:

        <input
        type="text"
        name="instagram"
        value={formData.instagram}
        onChange={handleChange}
        placeholder="https://instagram.com/..."
        style={{
            marginLeft: "10px",
        }}
        />

        <br />
        <br />

        YouTube:

        <input
        type="text"
        name="youtube"
        value={formData.youtube}
        onChange={handleChange}
        placeholder="https://youtube.com/..."
        style={{
            marginLeft: "10px",
        }}
        />

        <br />
        <br />

        Spotify:

        <input
        type="text"
        name="spotify"
        value={formData.spotify}
        onChange={handleChange}
        placeholder="https://spotify.com/..."
        style={{
            marginLeft: "10px",
        }}
        />

        <br />
        <br />

        Website:

        <input
        type="text"
        name="website"
        value={formData.website}
        onChange={handleChange}
        placeholder="https://..."
        style={{
            marginLeft: "10px",
        }}
        />
        <br></br><br></br>

        Profile Image:

        <input
          type="file"
          accept="image/*"
          onChange={(e) => {

            const file =
              e.target.files[0];

            setProfileImage(
              file
            );

            if (file) {

              setPreview(
                URL.createObjectURL(
                  file
                )
              );

            }

          }}
        />

        <br />
        <br />

        {preview && (

          <img
            src={preview}
            alt="Preview"
            style={{
              width: "220px",
              height: "220px",
              objectFit: "cover",
              borderRadius: "12px",
            }}
          />

        )}

        <br />
        <br />

        {error && (

          <p>
            {error}
          </p>

        )}

        <button
          type="submit"
        >
          Save Changes
        </button>

      </form>
      <br></br><br></br><br></br><br></br><br></br><br></br>

    </div>

  );

}

export default EditArtistProfilePage;