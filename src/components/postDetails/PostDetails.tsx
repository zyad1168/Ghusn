import { useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import LoaderScreen from "../LoaderScreen/LoaderScreen";
import PostCard from "../postCard/PostCard";

export default function PostDetails() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { userToken } = useContext(AuthContext);
  const token = userToken || localStorage.getItem("userToken");

  function getPostDetails() {
    return axios.get(`https://route-posts.routemisr.com/posts/${postId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  function getPostComments() {
    return axios.get(
      `https://route-posts.routemisr.com/posts/${postId}/comments`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  }

  const {
    data: postDetailsRes,
    isLoading: isPostDetailsLoading,
    isError: isPostDetailsError,
    refetch,
  } = useQuery({
    queryKey: ["getPostDetails", postId],
    queryFn: getPostDetails,
    enabled: Boolean(token && postId),
  });

  const { data: postCommentsRes } = useQuery({
    queryKey: ["getPostComments", postId],
    queryFn: getPostComments,
    enabled: Boolean(token && postId),
  });

  if (isPostDetailsLoading) {
    return <LoaderScreen />;
  }

  if (isPostDetailsError) {
    return (
      <div className="min-h-screen bg-[#f4f5f7] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-3 max-w-sm w-full">
          <p className="text-sm font-bold text-slate-800">
            Something went wrong while loading post details.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-4 py-2 rounded-xl bg-[#1d6ef2] hover:bg-[#165bd0] text-white text-xs font-semibold cursor-pointer"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const postItem =
    postDetailsRes?.data?.data?.post ??
    postDetailsRes?.data?.post ??
    (postDetailsRes?.data?.data &&
    typeof postDetailsRes.data.data === "object" &&
    !Array.isArray(postDetailsRes.data.data)
      ? postDetailsRes.data.data
      : undefined);

  if (!postItem) {
    return (
      <div className="min-h-screen bg-[#f4f5f7] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-3 max-w-sm w-full">
          <p className="text-sm font-bold text-slate-800">Post not found.</p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            ← Back
          </button>
        </div>
      </div>
    );
  }

  const commentsList =
    postCommentsRes?.data?.data?.comments ??
    postCommentsRes?.data?.comments ??
    (Array.isArray(postCommentsRes?.data?.data)
      ? postCommentsRes.data.data
      : []);

  return (
    <div className="min-h-screen bg-[#f4f5f7] py-5">
      <div className="max-w-3xl mx-auto px-3 sm:px-6 space-y-4">
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-[0_1px_2px_rgba(15,23,42,0.03)] cursor-pointer transition-colors"
          >
            <span>← Back</span>
          </button>
        </div>

        <PostCard
          post={postItem}
          isPageDetails
          allComments={Array.isArray(commentsList) ? commentsList : []}
        />
      </div>
    </div>
  );
}