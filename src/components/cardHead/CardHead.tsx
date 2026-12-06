import { CardHeader } from "@heroui/card";
import {
  Image,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Textarea,
  Input,
  useDisclosure,
} from "@heroui/react";
import { AuthContext } from "../../context/AuthContext";
import { useContext, useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

export default function CardHead({
  name,
  photo,
  createAt,
  postUserId = "",
  postId = "",
  postBody = "",
  postImage = "",
  commentUserId = "",
  commentId = "",
  commentContent = "",
  commentImage = "",
  isCommentDetails = false,
}: {
  name: string;
  photo: string;
  createAt: string;
  postUserId?: string;
  postId?: string;
  postBody?: string;
  postImage?: string;
  commentUserId?: string;
  commentId?: string;
  commentContent?: string;
  commentImage?: string;
  isCommentDetails?: boolean;
}) {
  const { userId, userToken } = useContext(AuthContext);
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
  const [updatedBody, setUpdatedBody] = useState(
    isCommentDetails ? commentContent : postBody,
  );
  const [updatedImage, setUpdatedImage] = useState<File | null>(null);

  const objQueryClient = useQueryClient();

  const objectPreviewUrl = useMemo(() => {
    if (!updatedImage) return "";
    return URL.createObjectURL(updatedImage);
  }, [updatedImage]);

  useEffect(() => {
    return () => {
      if (objectPreviewUrl) {
        URL.revokeObjectURL(objectPreviewUrl);
      }
    };
  }, [objectPreviewUrl]);

  const currentMediaUrl = isCommentDetails ? commentImage : postImage;
  const previewUrl = objectPreviewUrl || currentMediaUrl;

  function openEditModal() {
    setUpdatedBody(isCommentDetails ? commentContent : postBody);
    setUpdatedImage(null);
    onOpen();
  }

  function handleUpdatePost(formData: FormData) {
    return axios.put(
      `https://route-posts.routemisr.com/posts/${postId}`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      },
    );
  }

  function handleUpdateComment(formData: FormData) {
    return axios.put(
      `https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      },
    );
  }

  const { mutate: mutateUpdatePost, isPending: isUpdatingPost } = useMutation({
    mutationFn: handleUpdatePost,
    onSuccess: () => {
      objQueryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
      objQueryClient.invalidateQueries({ queryKey: ["getPostDetails", postId] });
      setUpdatedImage(null);
      onClose();
    },
    onError: (error) => {
      console.log(error);
    },
  });

  const { mutate: mutateUpdateComment, isPending: isUpdatingComment } =
    useMutation({
      mutationFn: handleUpdateComment,
      onSuccess: () => {
        objQueryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        objQueryClient.invalidateQueries({
          queryKey: ["getPostComments", postId],
        });
        objQueryClient.invalidateQueries({
          queryKey: ["getPostDetails", postId],
        });
        setUpdatedImage(null);
        onClose();
      },
      onError: (error) => {
        console.log(error);
      },
    });

  const isUpdating = isCommentDetails ? isUpdatingComment : isUpdatingPost;

  function handleSubmitUpdate() {
    if (isCommentDetails) {
      const formData = new FormData();
      formData.append("content", updatedBody);
      if (updatedImage) {
        formData.append("image", updatedImage);
      }
      mutateUpdateComment(formData);
    } else {
      const formData = new FormData();
      formData.append("body", updatedBody);
      if (updatedImage) {
        formData.append("image", updatedImage);
      }
      mutateUpdatePost(formData);
    }
  }

  function handleDeletePost() {
    return axios.delete(`https://route-posts.routemisr.com/posts/${postId}`, {
      headers: {
        Authorization: `Bearer ${userToken}`,
      },
    });
  }

  function handleDeleteComment() {
    return axios.delete(
      `https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}`,
      {
        headers: {
          Authorization: `Bearer ${userToken}`,
        },
      },
    );
  }

  const { mutate: mutateDeleteComment } = useMutation({
    mutationFn: handleDeleteComment,
    onSuccess: (data) => {
      console.log(data);
      objQueryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
      objQueryClient.invalidateQueries({ queryKey: ["getPostComments", postId] });
      objQueryClient.invalidateQueries({ queryKey: ["getPostDetails", postId] });
    },
    onError: (error) => {
      console.log(error);
    },
  });

  const { mutate: mutateDeletePost } = useMutation({
    mutationFn: handleDeletePost,
    onSuccess: (data) => {
      console.log(data);
      objQueryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
    },
    onError: (error) => {
      console.log(error);
    },
  });

  function handleDeleteChoice() {
    if (isCommentDetails) {
      mutateDeleteComment();
    } else {
      mutateDeletePost();
    }
  }

  return (
    <>
      <CardHeader className="flex gap-3 justify-between">
        <div className="flex gap-3">
          <Image
            alt="heroui logo"
            height={40}
            radius="sm"
            src={photo}
            width={40}
            fallbackSrc="https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
          />
          <div className="flex flex-col">
            <p className="text-md">{name}</p>
            <p className="text-small text-default-500">
              {createAt?.slice(0, 10)}
            </p>
          </div>
        </div>
        {(userId === postUserId || commentUserId === userId) && (
          <Dropdown>
            <DropdownTrigger>
              <Button className="bg-transparent" variant="flat">
                <i className="fa-solid fa-ellipsis-vertical"></i>
              </Button>
            </DropdownTrigger>
            <DropdownMenu aria-label="Static Actions">
              <DropdownItem key="new" onPress={openEditModal}>
                <i className="fa-solid fa-pen-to-square"></i>Update
              </DropdownItem>
              <DropdownItem key="copy" onPress={handleDeleteChoice}>
                <i className="fa-solid fa-trash"></i>Delete
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        )}
      </CardHeader>

      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onCloseModal) => (
            <>
              <ModalHeader>
                {isCommentDetails ? "Update Comment" : "Update Post"}
              </ModalHeader>
              <ModalBody className="space-y-4">
                <Textarea
                  label={isCommentDetails ? "Comment text" : "Post text"}
                  value={updatedBody}
                  onValueChange={setUpdatedBody}
                />
                {previewUrl && (
                  <img
                    src={previewUrl}
                    alt="preview"
                    className="w-full h-40 object-cover rounded-lg"
                  />
                )}
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setUpdatedImage(file);
                  }}
                />
              </ModalBody>
              <ModalFooter>
                <Button variant="flat" onPress={onCloseModal}>
                  Cancel
                </Button>
                <Button
                  color="primary"
                  isLoading={isUpdating}
                  onPress={handleSubmitUpdate}
                >
                  Save
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}