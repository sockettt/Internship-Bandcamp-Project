import {
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import api from "../services/api";

import {
  useAuth,
} from "../context/AuthContext";

function LoginPage() {

  const navigate =
    useNavigate();

  const { login } =
    useAuth();

  const [formData,
    setFormData] =
    useState({

      username: "",
      password: "",
    });

  const [error,
    setError] =
    useState("");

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

      setError("");

      try {

        const response =
          await api.post(
            "/accounts/login/",
            formData
          );

        login(
          response.data
        );

        navigate("/");

      } catch {

        setError(
          "Invalid credentials"
        );
      }
    };

  return (

    <div className="auth-page">

      <h1>Login</h1>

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

        {error && (
          <p className="error-text">
            {error}
          </p>
        )}

        <div
          style={{
            textAlign: "right",
            marginBottom: "15px",
          }}
        >

          <span
            onClick={() =>
              navigate(
                "/forgot-password"
              )
            }
            style={{
              cursor: "pointer",
              color: "#9f6cff",
            }}
          >

            Forgot Password?

          </span>

        </div>

        <button
          type="submit"
        >
          Login
        </button>

      </form>

    </div>
  );
}

export default LoginPage;