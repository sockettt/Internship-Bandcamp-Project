import {
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import api from "../services/api";

function RegisterPage() {

  const navigate =
    useNavigate();

  const [formData,
    setFormData] =
    useState({

      username: "",
      email: "",
      password: "",
      role: "listener",
    });

  const handleChange =
    (e) => {

      setFormData({

        ...formData,

        [e.target.name]:
          e.target.value,
      });
    };

  const handleSubmit =
    async (e) => {

      e.preventDefault();

      try {

        await api.post(
          "/accounts/register/",
          formData
        );

        navigate(
          "/login"
        );

      } catch (error) {

        console.error(
          error
        );
      }
    };

  return (

    <div className="auth-page">

      <h1>
        Register
      </h1>

      <form
        onSubmit={
          handleSubmit
        }
        className="auth-form"
      >

        <input
          type="text"
          name="username"
          placeholder="Username"
          value={
            formData.username
          }
          onChange={
            handleChange
          }
          required
        />

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={
            formData.email
          }
          onChange={
            handleChange
          }
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={
            formData.password
          }
          onChange={
            handleChange
          }
          required
        />

        <select
          name="role"
          value={
            formData.role
          }
          onChange={
            handleChange
          }
        >

          <option value="listener">
            Listener
          </option>

          <option value="artist">
            Artist
          </option>

        </select>

        <button
          type="submit"
        >
          Register
        </button>

      </form>

    </div>
  );
}

export default RegisterPage;