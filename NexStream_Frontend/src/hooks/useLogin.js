import { useState } from "react";
import { useDispatch } from "react-redux";
import { login } from "../store/slices/authSlice";

const getErrorMessage = (err, fallback = "Something went wrong") => {
  if (typeof err === "string") return err;
  if (err?.message) return err.message;
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.data?.message) return err.data.message;
  return fallback;
};

export const useLogin = () => {
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const validateField = (name, value) => {
    let error = "";

    if (name === "email") {
      if (!value.trim()) error = "Email required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        error = "Invalid email";
    }

    if (name === "password") {
      if (!value) error = "Password required";
      else if (value.length < 6)
        error = "Minimum 6 characters";
    }

    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((p) => ({ ...p, [name]: value }));

    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value),
    }));
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    const newErrors = {
      email: validateField("email", formData.email),
      password: validateField("password", formData.password),
    };

    if (newErrors.email || newErrors.password) {
      setErrors(newErrors);
      return;
    }

    try {
      await dispatch(login(formData)).unwrap();
    } catch (err) {
      setErrors({
        general: getErrorMessage(err, "Login failed"),
      });
    }
  };

  return {
    formData,
    errors,
    showPassword,
    setShowPassword,
    handleChange,
    handleSubmit,
  };
};
