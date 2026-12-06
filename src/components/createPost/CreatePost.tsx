import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
} from "@heroui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useRef, useState } from "react";
import { Form, useForm, type FieldValues } from "react-hook-form";
import { toast } from "react-hot-toast";

export default function CreatePost({
  isOpen,
  onOpenChange,
  onClose,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onClose: () => void;
}) {
  const queryClientObj = useQueryClient();

  const [imagePreview, setImagePreview] = useState("");
  const { handleSubmit, register, control, reset: resetForm } = useForm();
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const contentInputRef = useRef<HTMLInputElement | null>(null);

  const { ref: rhfImageRef, ...imageRegister } = register("image");
  const { ref: rhfContentRef, ...contentRegister } = register("body");

  function handleAddPost(values: FieldValues) {
    const formData = new FormData();
    if (values.body) {
      formData.append("body", values.body);
    }
    if (values.image?.[0]) {
      formData.append("image", values.image[0]);
    }

    return axios.post(`https://route-posts.routemisr.com/posts`, formData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("userToken")}`,
      },
    });
  }

  const {
    isPending,
    error,
    isError,
    mutate,
    reset: resetMutation,
  } = useMutation({
    mutationFn: handleAddPost,
    onSuccess: (data) => {
      console.log(data);
      resetForm();
      onOpenChange(false);
      onClose();

      queryClientObj.invalidateQueries({ queryKey: ["getAllPosts"] });
      toast.success("Post added successfully", {
        position: "bottom-right",
        duration: 3000,
      });
    },
    onError: (error) => {
      console.log(error);
      toast.error("An error occurred", {
        position: "bottom-right",
        duration: 3000,
      });
    },
  });

  function handleImagePreview(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  }

  function clearImagePreview() {
    setImagePreview("");
    if (imageInputRef.current !== null) {
      imageInputRef.current.value = "";
    }
    if (contentInputRef.current !== null) {
      contentInputRef.current.value = "";
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      placement="top-center"
      onOpenChange={(nextIsOpen) => {
        if (!nextIsOpen) {
          resetForm();
          resetMutation();
          clearImagePreview();
        }
        onOpenChange(nextIsOpen);
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">
              Create Post
            </ModalHeader>
            <ModalBody>
              <Form control={control} className="flex flex-col gap-4">
                <Input
                  type="text"
                  placeholder="Enter your Content"
                  variant="bordered"
                  {...contentRegister}
                  ref={(element : HTMLInputElement | null) => {
                    contentInputRef.current = element;
                    rhfContentRef(element);
                  }}
                />

                <Input
                  className="mt-2"
                  type="file"
                  variant="bordered"
                  {...imageRegister}
                  onChange={(event) => {
                    handleImagePreview(event);
                    imageRegister.onChange(event);
                  }}
                  ref={(element : HTMLInputElement | null) => {
                    imageInputRef.current = element;
                    rhfImageRef(element);
                  }}
                />
                {isError && (
                  <p className="text-danger text-center">
                    {axios.isAxiosError(error)
                      ? error.response?.data.message
                      : ""}
                  </p>
                )}
              </Form>

              {imagePreview && (
                <div className="relative w-full">
                  <button
                    onClick={clearImagePreview}
                    type="button"
                    className="absolute right-1 top-1 z-10 cursor-pointer text-white rounded-full w-6 h-6"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                  <img
                    src={imagePreview}
                    className="w-full h-100 object-cover object-center"
                    alt="preview"
                  />
                </div>
              )}
            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="flat" onPress={onClose}>
                Close
              </Button>
              <Button
                color="primary"
                type="submit"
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
  );
}