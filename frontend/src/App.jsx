import { Routes, Route } from "react-router-dom";

import MainLayout from "./layout/MainLayout";

import HomePage from "./pages/HomePage";
import TrendingPage from "./pages/TrendingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

import TrackDetailPage from "./pages/TrackDetailPage";
import ArtistPage from "./pages/ArtistPage";

import SearchPage from "./pages/SearchPage";

import DashboardPage from "./pages/DashboardPage";

import CreateTrackPage from "./pages/CreateTrackPage";

import EditTrackPage from "./pages/EditTrackPage";

import CreateReleasePage from "./pages/CreateReleasePage";

import ReleaseDetailPage from "./pages/ReleaseDetailPage";

import PublicReleasePage from "./pages/PublicReleasePage";

import EditReleasePage from "./pages/EditReleasePage";

import EditArtistProfilePage from "./pages/EditArtistProfilePage";

function App() {

  return (
    <Routes>

      <Route path="/" element={<MainLayout />}>

        <Route index element={<HomePage />} />

        <Route
          path="trending"
          element={<TrendingPage />}
        />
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
          path="dashboard/upload"
          element={<CreateTrackPage />}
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

      </Route>

    </Routes>
  );
}

export default App;