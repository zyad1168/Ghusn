import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Home from "./components/home/Home";
import Register from "./components/register/Register";
import NotFound from "./components/not-found/NotFound";
import Login from "./components/login/Login";
import { HeroUIProvider } from "@heroui/react";
import AllPosts from "./components/allPosts/AllPosts";
import { AuthContextProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/protectedRoute/ProtectedRoute";
import Profile from "./components/profile/Profile";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PostDetails from "./components/postDetails/PostDetails";
import { Toaster } from "react-hot-toast";
import PublicRoute from "./components/publicRoute/PublicRoute";
import FindFriends from "./components/findFriends/FindFriends";
import AllSuggestedFriends from "./components/allSuggestedFriends/AllSuggestedFriends";
import ChangePassword from "./components/changePassword/ChangePassword";
import Notifications from "./components/notifications/Notifications";

const router = createBrowserRouter([
  {
    path: "",
    element: <Layout />,
    children: [
      {
        index: true,
        element: (
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        ),
      },
      {
        path: "find-friends",
        element: (
          <ProtectedRoute>
            <FindFriends />
          </ProtectedRoute>
        ),
      },
      {
        path: "suggestions",
        element: (
          <ProtectedRoute>
            <AllSuggestedFriends />
          </ProtectedRoute>
        ),
      },
      {
        path: "change-password",
        element: (
          <ProtectedRoute>
            <ChangePassword />
          </ProtectedRoute>
        ),
      },
      {
        path: "notifications",
        element: (
          <ProtectedRoute>
            <Notifications />
          </ProtectedRoute>
        ),
      },
      {
        path: "post-details/:postId",
        element: (
          <ProtectedRoute>
            <PostDetails />
          </ProtectedRoute>
        ),
      },
      {
        path: "login",
        element: (
          <PublicRoute>
            <Login />
          </PublicRoute>
        ),
      },
      {
        path: "register",
        element: (
          <PublicRoute>
            <Register />
          </PublicRoute>
        ),
      },
      {
        path: "allPosts",
        element: (
          <ProtectedRoute>
            <AllPosts />
          </ProtectedRoute>
        ),
      },
      {
        path: "profile",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      {
        path: "profile/:userId",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

const queryClient = new QueryClient();

export default function App() {
  return (
    <div>
      <QueryClientProvider client={queryClient}>
        <AuthContextProvider>
          <HeroUIProvider>
            <RouterProvider router={router} />
          </HeroUIProvider>
        </AuthContextProvider>
      </QueryClientProvider>
      <Toaster />
    </div>
  );
}