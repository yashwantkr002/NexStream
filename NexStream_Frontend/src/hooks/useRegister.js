import { useState } from "react";
import { useDispatch } from "react-redux";
import { register } from "../store/slices/authSlice";
import { addNotification } from "../store/slices/uiSlice";
import { getNewPasswordValidationError } from "../utils/password.validation.js";

const getErrorMessage = (err, fallback = "Something went wrong") => {
  if (typeof err === "string") return err;
  if (err?.message) return err.message;
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.data?.message) return err.data.message;
  return fallback;
};

export const useRegister = () => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim())
      newErrors.fullName = "Full name required";

    if (!formData.username.trim())
      newErrors.username = "Username required";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Invalid email";

    const passwordError =
      getNewPasswordValidationError(formData.password);

    if (passwordError) {
      newErrors.password = passwordError;
    }

    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    if (!avatar)
      newErrors.avatar = "Avatar required";

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((p) => ({ ...p, [name]: value }));

    setErrors((prev) => {
      const newErrors = { ...prev };

      if (name === "fullName" && !value.trim())
        newErrors.fullName = "Full name required";
      else if (name === "username" && !value.trim())
        newErrors.username = "Username required";
      else if (
        name === "email" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
      )
        newErrors.email = "Invalid email";
      else if (name === "password") {
        const passwordError = getNewPasswordValidationError(value);

        if (passwordError) {
          newErrors.password = passwordError;
        } else {
          delete newErrors.password;
        }

        if (formData.confirmPassword && value !== formData.confirmPassword) {
          newErrors.confirmPassword = "Passwords do not match";
        } else {
          delete newErrors.confirmPassword;
        }
      } else if (
        name === "confirmPassword" &&
        value !== formData.password
      )
        newErrors.confirmPassword = "Passwords do not match";
      else {
        delete newErrors[name];
      }

      return newErrors;
    });
  };

  const handleAvatar = (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((p) => ({
        ...p,
        avatar: "Only image files allowed",
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((p) => ({
        ...p,
        avatar: "Max size 2MB",
      }));
      return;
    }

    setAvatar(file);
    setErrors((p) => ({ ...p, avatar: "" }));

    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      // API CALL HERE
    const userData = new FormData();
    userData.append('fullName', formData.fullName);
    userData.append('username', formData.username);
    userData.append('email', formData.email);
    userData.append('password', formData.password);
    userData.append('avatar', avatar);
    const result = await dispatch(register(userData)).unwrap();
    if (result){
            dispatch(addNotification({
              message: 'Registration successful!',
              type: 'success',
            }));
          }
      
    } catch (err) {
      const errorMessage = getErrorMessage(err, "Registration failed");
      console.error("Registration error:", err);
      setErrors({ message: errorMessage });

      dispatch(addNotification({
        message: errorMessage,
        type: 'error',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    errors,
    isSubmitting,
    avatarPreview,
    handleChange,
    handleAvatar,
    handleSubmit,
  };
};