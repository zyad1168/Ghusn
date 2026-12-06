import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "react-hot-toast";
import { AuthContext } from "../../context/AuthContext";

interface ProfilePhotoUploaderProps {
  currentPhoto?: string;
  userName?: string;
}

const DEFAULT_AVATAR =
  "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png";

export default function ProfilePhotoUploader({
  currentPhoto,
  userName = "User",
}: ProfilePhotoUploaderProps) {
  const { userToken } = useContext(AuthContext);
  const token = userToken || localStorage.getItem("userToken");
  const queryClient = useQueryClient();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const previewUrl = useMemo(() => {
    if (!selectedFile) return "";
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const { mutate: uploadPhotoMutate, isPending } = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("photo", file);

      return axios.put(
        "https://route-posts.routemisr.com/users/upload-photo",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
    },
    onSuccess: () => {
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      queryClient.invalidateQueries({ queryKey: ["getProfileData"] });
      queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
      queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });
      toast.success("Profile photo updated", {
        position: "bottom-right",
        duration: 2500,
      });
    },
    onError: (err) => {
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Failed to upload photo"
          : "Failed to upload photo",
        { position: "bottom-right", duration: 2500 },
      );
    },
  });

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    setSelectedFile(file);
  }

  function handleCancelSelection() {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col items-start gap-2.5">
      <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0">
        <img
          src={previewUrl || currentPhoto || DEFAULT_AVATAR}
          alt={userName}
          className="w-full h-full rounded-full object-cover border-4 border-white shadow-sm bg-slate-100"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          disabled={isPending}
          onClick={() => fileInputRef.current?.click()}
          title="Change profile photo"
          aria-label="Change profile photo"
          className="absolute bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-[#1d6ef2] hover:bg-[#165bd0] disabled:opacity-60 text-white shadow-md flex items-center justify-center cursor-pointer transition-colors"
        >
          {isPending ? (
            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          ) : (
            <i className="fa-solid fa-camera text-xs"></i>
          )}
        </button>
      </div>

      {selectedFile && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => uploadPhotoMutate(selectedFile)}
            className="px-3 py-1.5 rounded-xl bg-[#1d6ef2] hover:bg-[#165bd0] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            {isPending ? "Uploading..." : "Save photo"}
          </button>
          <button
            type="button"
            disabled={isPending}
            onClick={handleCancelSelection}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}