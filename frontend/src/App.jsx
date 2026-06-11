import { Routes, Route } from "react-router-dom";

import MainLayout from "./layout/MainLayout";

import HomePage from "./pages/HomePage";

import LoginPage from "./pages/LoginPage";

import RegisterPage from "./pages/RegisterPage";

import TrackDetailPage from "./pages/TrackDetailPage";

import ArtistPage from "./pages/ArtistPage";

import SearchPage from "./pages/SearchPage";

import DashboardPage from "./pages/DashboardPage";

import EditTrackPage from "./pages/EditTrackPage";

import CreateReleasePage from "./pages/CreateReleasePage";

import ReleaseDetailPage from "./pages/ReleaseDetailPage";

import PublicReleasePage from "./pages/PublicReleasePage";

import EditReleasePage from "./pages/EditReleasePage";

import EditArtistProfilePage from "./pages/EditArtistProfilePage";

import CreateReleaseTrackPage from "./pages/CreateReleaseTrackPage";

import GenrePage from "./pages/GenrePage";

import AccountPage from "./pages/AccountPage";

import PasswordResetPage from "./pages/PasswordResetPage";

import ForgotPasswordPage from "./pages/ForgotPasswordPage";

import ForgotPasswordResetPage from "./pages/ForgotPasswordResetPage";

import PlaylistPage from "./pages/PlaylistPage";

import PlaylistDetailPage from "./pages/PlaylistDetailPage";

import LikedSongsPage from "./pages/LikedSongsPage";

function App() {

  return (
    <Routes>

      <Route path="/" element={<MainLayout />}>

        <Route index element={<HomePage />} />

        <Route
          path="tracks/:trackId"
          element={<TrackDetailPage />}
        />

        <Route
          path="releases/:releaseId"
          element={<PublicReleasePage />}
        />

        <Route
          path="artists/:artistId"
          element={<ArtistPage />}
        />

        <Route
          path="dashboard"
          element={<DashboardPage />}
        />

        <Route
          path="dashboard/tracks/:trackId/edit"
          element={<EditTrackPage />}
        />

        <Route
          path="search"
          element={<SearchPage />}
        />

        <Route
          path="/dashboard/releases/:releaseId"
          element={
            <ReleaseDetailPage />
          }
        />

        <Route
          path="dashboard/releases/create"
          element={<CreateReleasePage />}
        />
        <Route
          path="login"
          element={<LoginPage />}
        />

        <Route
          path="register"
          element={<RegisterPage />}
        />

        <Route
          path="dashboard/releases/:releaseId/edit"
          element={<EditReleasePage />}
        />

        <Route
          path="/dashboard/profile/edit"
          element={
            <EditArtistProfilePage />
          }
        />

        <Route
          path="dashboard/releases/:releaseId/tracks/create"
          element={<CreateReleaseTrackPage />}
        />

        <Route
          path="/genres/:genreName"
          element={<GenrePage />}
        />

        <Route
          path="/account"
          element={<AccountPage />}
        />

        <Route
          path="/playlists"
          element={<PlaylistPage />}
        />

        <Route
          path="/playlists/:playlistId"
          element={
            <PlaylistDetailPage />
          }
        />

        <Route
          path="/account/password"
          element={<PasswordResetPage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/forgot-password/reset"
          element={<ForgotPasswordResetPage />}
        />

        <Route
          path="/liked-songs"
          element={<LikedSongsPage />}
        />

      </Route>

    </Routes>
  );
}

export default App;