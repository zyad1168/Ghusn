import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  useDisclosure,
  Input,
} from "@heroui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useForm, type FieldValues } from "react-hook-form";

export default function CreateComment({
  commentsCount,
  postId,
  isPageDetails,
}: {
  commentsCount: number;
  postId: string;
  isPageDetails: boolean;
}) {
  const queryClientObj = useQueryClient();
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

  const { register, handleSubmit, reset: resetForm } = useForm({});

  function handleAddComment(values: FieldValues) {
    const formData = new FormData();
    if (values.content) {
      formData.append("content", values.content);
    }
    if (values.image?.[0]) {
      formData.append("image", values.image[0]);
    }
    return axios.post(
      `https://route-posts.routemisr.com/posts/${postId}/comments`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("userToken")}`,
        },
      },
    );
  }

  const {
    isError,
    error,
    isPending,
    mutate,
    reset: resetMutation,
  } = useMutation({
    mutationFn: handleAddComment,
    onSuccess: (data) => {
      console.log(data);
      if (isPageDetails) {
        queryClientObj.invalidateQueries({
          queryKey: ["getPostDetails", postId],
        });
        queryClientObj.invalidateQueries({
          queryKey: ["getPostComments", postId],
        });
      } else {
        queryClientObj.invalidateQueries({
          queryKey: ["getAllPosts"],
        });
      }

      onClose();
    },
    onError: (error) => {
      console.log(error);
    },
  });

  function handleOpenModal() {
    resetForm();
    resetMutation();
    onOpen();
  }

  return (
    <>
      <Button
        onPress={handleOpenModal}
        className="inline-flex items-center gap-1.5"
      >
        <i className="fa-regular fa-comment"></i>
        {commentsCount > 0 && <span>{commentsCount}</span>}
        <span>Comment</span>
      </Button>

      <Modal isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Create Comment
              </ModalHeader>
              <ModalBody>
                <form className="flex flex-col gap-3">
                  <Input
                    {...register("content")}
                    type="text"
                    placeholder="Enter your Content"
                    variant="bordered"
                  />

                  <Input
                    {...register("image")}
                    type="file"
                    variant="bordered"
                  />
                </form>
                {isError && (
                  <p className="text-danger text-center">
                    {(error as any)?.response?.data?.message}
                  </p>
                )}
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="flat" onPress={onClose}>
                  Close
                </Button>
                <Button
                  color="primary"
                  isLoading={isPending}
                  onPress={() => {
                    handleSubmit((values) => {
                      mutate(values);
                    })();
                  }}
                >
                  Add
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}