import React, { useState, useRef, useEffect } from "react";
import logo from "../Images/logo.png";
import { FaUpload } from "react-icons/fa";
import { ThreeDot } from "react-loading-indicators";
import { toast, ToastContainer } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { submitForm } from "./Networking/APIs/ResgistrationFormApi";
import { BaseURl, UploadDocs } from "./Networking/APIs/NWconfig";
import Loader from "./Component/Loader";
import { Country, State, City } from "country-state-city";
import { US_STATE_CITY_DATA } from "./Component/staticData";
import "./BasicForm.css";

const ALLOWED_COUNTRIES = {
  // North America
  US: "United States",
  CA: "Canada",
  // South America
  AR: "Argentina",
  BO: "Bolivia",
  BR: "Brazil",
  CL: "Chile",
  CO: "Colombia",
  EC: "Ecuador",
  GY: "Guyana",
  PY: "Paraguay",
  PE: "Peru",
  SR: "Suriname",
  UY: "Uruguay",
  VE: "Venezuela",
};

const initialFormData = {
  email: "",
  firstName: "",
  lastName: "",
  address: "",
  city: "",
  country: "",
  state: "",
  zipCode: "",
  phone: "",
  resume: null,
  howHeard: "",
  onCallAcknowledge: "",
  hasSmartphone: "",
  canRespondAlerts: "",
  hasSecurityLicense: "",
  canPassBackgroundCheck: "",
  hasReliableTransport: "",
  unarmed: "",
  armed: "",
  english_language: "",
  privacyAccepted: false,
  gender: "",
  race: "",
  veteranStatus: "",
  disabilityStatus: "",
  fullName: "",
  images: [],
  imagePreviews: [],
  verificationVideo: null,
  license_number: "",
  expiration_date: "",
  security_guard_license: { files: [], previews: [], base64Map: {} },
  driver_license: { files: [], previews: [], base64Map: {} },
  social_security_card: { files: [], previews: [], base64Map: {} },
  firewatch_certificate: { files: [], previews: [], base64Map: {} },
};

const QuotationForm1 = () => {
  const dispatch = useDispatch();
  const resumeInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  const [showModal, setShowModal] = useState(false);
  const [showResumeError, setShowResumeError] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [securityLicenseOptional, setSecurityLicenseOptional] = useState(false);

  const openModal = () => setShowModal(true);
  const closeModal = () => setShowModal(false);

  const [showDefinitions, setShowDefinitions] = useState(false);
  const [showVideoInstructions, setShowVideoInstructions] = useState(false);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);

  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedCode, setSelectedCode] = useState("");
  const [selectedState, setSelectedState] = useState("");

  const [selectedCity, setSelectedCity] = useState("");
  const [cities, setCities] = useState([]);
  const [fastguardLoading, setFastguardLoading] = useState(false);

  useEffect(() => {
    const allCountries = Country.getAllCountries();
    console.log("All Countries:", allCountries);

    // Filter to only show USA, Canada, and South American countries
    const filtered = allCountries.filter(
      (country) => ALLOWED_COUNTRIES[country.isoCode],
    );

    console.log("Filtered Countries (USA, Canada, South America):", filtered);
    setCountries(filtered);

    // Optional: Sort countries alphabetically by name
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const refs = {
    security_guard_license: useRef(null),
    driver_license: useRef(null),
    social_security_card: useRef(null),
    firewatch_certificate: useRef(null),
  };

  const headshotRef = useRef(null);
  const securityLicenseRef = useRef(null);
  const driverLicenseRef = useRef(null);
  const verificationVideoRef = useRef(null);
  const verificationVideoInputRef = useRef(null);

  const toggleDefinitions = (e) => {
    e.preventDefault();
    setShowDefinitions(!showDefinitions);
  };

  const toggleVideoInstructions = (e) => {
    e.preventDefault();
    setShowVideoInstructions(!showVideoInstructions);
  };

  const { loading } = useSelector((state) => state.formSlice);

  const [formData, setFormData] = useState(initialFormData);
  const [uploadingStatus, setUploadingStatus] = useState({
    headshot_image: false,
    resume: false,
    security_guard_license: false,
    driver_license: false,
    firewatch_certificate: false,
    verificationVideo: false,
  });
  const [uploadedFileNames, setUploadedFileNames] = useState({
    headshot_image: "",
    resume: "",
    security_guard_license: "",
    driver_license: "",
    firewatch_certificate: "",
    verificationVideo: "",
  });

  // Clear a specific field error
  const clearFieldError = (fieldName) => {
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  };

  const scrollToEmailField = () => {
    const emailElement = document.getElementById("email");
    if (emailElement) {
      emailElement.scrollIntoView({ behavior: "smooth", block: "center" });
      emailElement.focus();
    }
  };

//   const presignAndUpload = async (file, documentKey, folderName = "") => {
//   if (!file) throw new Error("No file provided");

//   try {
//     setUploadingStatus((prev) => ({ ...prev, [documentKey]: true }));

//     const body = {
//       guard_email: formData.email || "",
//       filename: file.name,
//       folder_name: folderName || "",
//     };
//     // Get presigned URL
//     const res = await fetch(`${BaseURl}/${UploadDocs}`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify(body),
//     });

//     if (!res.ok) {
//       const err = await res.json().catch(() => null);
//       throw new Error(err?.error || "Failed to get presign URL");
//     }

//     const { upload_url: uploadUrl, s3_url: s3Url } = await res.json();

//     //  Upload to S3 with retry
//     const uploadWithRetry = async (retries = 3) => {
//       try {
//         const putRes = await fetch(uploadUrl, {
//           method: "PUT",
//           body: file,
//           headers: {
//             "Content-Type": file.type || "application/octet-stream",
//           },
//         });

//         if (!putRes.ok) throw new Error("Upload to S3 failed");
//       } catch (err) {
//         if (retries > 0) {
//           console.log("Retrying upload...");
//           return uploadWithRetry(retries - 1);
//         }
//         throw err;
//       }
//     };
//     await uploadWithRetry();
//     return s3Url;
//   } catch (error) {
//     console.error("Upload error:", error);
//     throw error;
//   } finally {
//     setUploadingStatus((prev) => ({ ...prev, [documentKey]: false }));
//   }
// };

const presignAndUpload = async (file, documentKey, folderName = "") => {
  if (!file) throw new Error("No file provided");

  try {
    setUploadingStatus((prev) => ({ ...prev, [documentKey]: true }));

    const body = {
      guard_email: formData.email || "",
      filename: file.name,
      folder_name: folderName || "",
    };

    const res = await fetch(`${BaseURl}/${UploadDocs}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => null);
      throw new Error(err?.error || "Failed to get presign URL");
    }

    const { upload_url: uploadUrl, s3_url: s3Url } = await res.json();

    // Upload with retry using XMLHttpRequest for better control
    const uploadWithRetry = async (retries = 3) => {
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        // Track progress
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100);
            // You can update a progress state here if needed
            // setUploadProgress(prev => ({ ...prev, [documentKey]: percentComplete }));
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve();
          } else {
            reject(new Error(`Network error ${xhr.status}`));
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Network error'));
        });

        xhr.addEventListener('timeout', () => {
          reject(new Error('Timeout'));
        });

        xhr.open('PUT', uploadUrl);
        xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
        xhr.timeout = 300000; // 5 minutes

        xhr.send(file);
      }).catch(async (err) => {
        if (retries > 0) {
          // Silent retry with exponential backoff
          const waitTime = Math.min(1000 * Math.pow(2, 3 - retries), 8000);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          return uploadWithRetry(retries - 1);
        }
        throw err;
      });
    };

    // Execute upload with retry
    await uploadWithRetry();

    // Success
    toast.success(`${file.name} uploaded successfully!`);
    return s3Url;

  } catch (error) {
    console.error("Upload error:", error);
    
    // Only show error after all retries
    toast.error("Network Failed");
    throw error;
    
  } finally {
    setUploadingStatus((prev) => ({ ...prev, [documentKey]: false }));
  }
};
  

  // Add this helper function near the top of your component
  const capitalizeFirstLetterOnly = (text) => {
    if (!text) return "";

    // Trim and convert to lowercase first, then capitalize first letter
    const trimmed = text.trim().toLowerCase();
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  };

  // For names with multiple words (like full name)
  const capitalizeEachWordFirstLetter = (text) => {
    if (!text) return "";

    // Split by spaces, capitalize first letter of each word, rest lowercase
    return text
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
     const maxLengthMap = {
    email: 255,
    firstName: 100,
    lastName: 100,
    fullName: 255,
    address: 255,
    zipCode: 15,
    license_number: 50,
  };

  if (maxLengthMap[name] && value.length > maxLengthMap[name]) {
    return; 
  }

    clearFieldError(name);

    if (name === "email") {
      if (value.length > 255) {
        return;
      }
      const cleanedEmail = value.toLowerCase().replace(/\s/g, "");
      setFormData((prev) => ({
        ...prev,
        email: cleanedEmail,
      }));
      return;
    }

    if (name === "phone") {
      const countryName =
        countries.find((c) => c.isoCode === selectedCountry)?.name || "";
      const countryCode = selectedCode;

      let digitsOnly = value.replace(/\D/g, "");

      if (countryCode === "+975" || countryName === "Bhutan") {
        digitsOnly = digitsOnly.slice(0, 8);
      } else if (countryCode === "+91" || countryName === "India") {
        digitsOnly = digitsOnly.slice(0, 10);
      } else if (
        countryCode === "+1" ||
        countryName === "United States" ||
        countryName === "Canada"
      ) {
        // US/Canada: 10 digits
        digitsOnly = digitsOnly.slice(0, 10);
      } else if (countryCode === "+44" || countryName === "United Kingdom") {
        // UK: 10-11 digits typically
        digitsOnly = digitsOnly.slice(0, 11);
      } else {
        // Default: max 15 digits (international standard)
        digitsOnly = digitsOnly.slice(0, 15);
      }

      setFormData((prev) => ({
        ...prev,
        phone: digitsOnly,
      }));
      return;
    }

    if (name === "firstName" || name === "lastName"){
      if(value.length > 100){
        return;
      }
    }
    if(name === "fullName"){
      if(value.length > 255){
        return;
      }
    }
    if (name === "firstName" || name === "lastName" || name === "fullName") {
      const sanitizedValue = value.replace(/[^a-zA-Z\s\-'.]/g, "");

      const cleanedValue = sanitizedValue
        .replace(/\s+/g, " ")
        .replace(/-+/g, "-")
        .replace(/\.+/g, ".")
        .trimStart();

      setFormData((prev) => ({
        ...prev,
        [name]: cleanedValue,
      }));
      return;
    }

    if (name === "address") {
      if (value.length > 255) {
        return;
      }
      const sanitizedValue = value.replace(/[^a-zA-Z0-9\s,.\-#/]/g, "");
      const cleanedValue = sanitizedValue
        .replace(/\s+/g, " ")
        .replace(/,+/g, ",")
        .replace(/\.+/g, ".")
        .replace(/-+/g, "-")
        .replace(/#+/g, "#")
        .replace(/\/+/g, "/")
        .trimStart();

      setFormData((prev) => ({
        ...prev,
        address: cleanedValue,
      }));
      return;
    }

    if (name === "zipCode") {

      if(value.length > 15){
        return;
      }
      // Get selected country name
      const countryName =
        countries.find((c) => c.isoCode === selectedCountry)?.name || "";

      if (countryName === "United States") {
        const digitsOnly = value.replace(/\D/g, "");
        setFormData((prev) => ({
          ...prev,
          zipCode: digitsOnly,
        }));

      } else if (countryName === "Canada") {
        // Allow alphanumeric and spaces, convert to uppercase
        let cleaned = value.replace(/[^a-zA-Z0-9\s]/g, "").toUpperCase();

        // Remove extra spaces and ensure proper format
        cleaned = cleaned.replace(/\s+/g, " ").trim();

        // Auto-insert space after 3rd character if not already present
        if (cleaned.length > 3 && !cleaned.includes(" ")) {
          cleaned = cleaned.slice(0, 3) + " " + cleaned.slice(3, 6);
        }

        setFormData((prev) => ({
          ...prev,
          zipCode: cleaned,
        }));
      }
    }

    if (name === "license_number") {
      if(value.length > 50){
        return;
      }
      const alphanumericOnly = value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
      setFormData((prev) => ({
        ...prev,
        license_number: alphanumericOnly,
      }));
      return;
    }

    if (name === "expiration_date") {
      setFormData((prev) => ({
        ...prev,
        expiration_date: value,
      }));

      // Immediately validate if it's a past date
      if (value) {
        const selectedDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
          setFieldErrors((prev) => ({
            ...prev,
            expiration_date: "Expiration date cannot be in the past.",
          }));
        }
      }
      return;
    }

    if (type === "checkbox") {
      if (name === "veteranStatusOption") {
        setFormData((prev) => ({
          ...prev,
          veteranStatus: checked
            ? value
            : prev.veteranStatus === value
              ? ""
              : prev.veteranStatus,
        }));
      } else if (name === "securityLicenseOptional") {
        setSecurityLicenseOptional(checked);
        if (checked) {
          clearFieldError("security_guard_license");
        }
      } else {
        setFormData((prev) => ({
          ...prev,
          [name]: checked,
        }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const openFilePicker = (inputRef) => {
    if (!formData.email?.trim()) {
      setFieldErrors((prev) => ({
        ...prev,
        email: "Please enter email first.",
      }));
      scrollToEmailField();
      return;
    }
    inputRef.current?.click();
  };

  const handleFileChange = (e) => {
    (async () => {
      if (!formData.email?.trim()) {
        setFieldErrors((prev) => ({
          ...prev,
          email: "Please enter email first.",
        }));
        e.target.value = null;
        return;
      }

      clearFieldError("resume");

      const file = e.target.files[0];
      if (!file) {
        setFormData((prev) => ({ ...prev, resume: null }));
        setUploadedFileNames((prev) => ({ ...prev, resume: "" }));
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        setFieldErrors((prev) => ({
          ...prev,
          resume: "File is too large. Maximum size is 2MB.",
        }));
        e.target.value = null;
        setFormData((prev) => ({ ...prev, resume: null }));
        setUploadedFileNames((prev) => ({ ...prev, resume: "" }));
        return;
      }

      const allowedExtensions = /(\.doc|\.docx|\.pdf)$/i;
      if (!allowedExtensions.exec(file.name)) {
        setFieldErrors((prev) => ({
          ...prev,
          resume: "Please upload resume in DOC, DOCX, PDF format.",
        }));
        e.target.value = null;
        setFormData((prev) => ({ ...prev, resume: null }));
        setUploadedFileNames((prev) => ({ ...prev, resume: "" }));
        return;
      }

      try {
        setUploadingStatus((prev) => ({ ...prev, resume: true }));
        const s3Url = await presignAndUpload(file, "resume", "resume");
        setFormData((prev) => ({ ...prev, resume: s3Url }));
        setUploadedFileNames((prev) => ({ ...prev, resume: file.name }));
        toast.success("Resume uploaded");
      } catch (err) {
        console.error(err);
        setFieldErrors((prev) => ({
          ...prev,
          resume: "Please upload again Resume.",
        }));
      } finally {
        setUploadingStatus((prev) => ({ ...prev, resume: false }));
        e.target.value = "";
      }
    })();
  };

  const handleVideoChange = (e) => {
    (async () => {
      if (!formData.email?.trim()) {
        setFieldErrors((prev) => ({
          ...prev,
          email: "Please enter email first.",
        }));
        e.target.value = null;
        scrollToEmailField();
        return;
      }

      clearFieldError("verificationVideo");

      const file = e.target.files[0];
      if (!file) {
        setFormData((prev) => ({ ...prev, verificationVideo: null }));
        setUploadedFileNames((prev) => ({ ...prev, verificationVideo: "" }));
        return;
      }

      const maxSizeInBytes = 5 * 1024 * 1024; // 5MB
      const allowedExtensions = /\.(mp4|mov|hevc)$/i;

      if (file.size > maxSizeInBytes) {
        setFieldErrors((prev) => ({
          ...prev,
          verificationVideo: "Video is too large. Maximum size is 5MB.",
        }));
        e.target.value = null;
        setFormData((prev) => ({ ...prev, verificationVideo: null }));
        setUploadedFileNames((prev) => ({ ...prev, verificationVideo: "" }));
        return;
      }

      if (!allowedExtensions.exec(file.name)) {
        setFieldErrors((prev) => ({
          ...prev,
          verificationVideo: "Please upload video in mp4, mov, hevc.",
        }));
        e.target.value = null;
        setFormData((prev) => ({ ...prev, verificationVideo: null }));
        setUploadedFileNames((prev) => ({ ...prev, verificationVideo: "" }));
        return;
      }

      try {
        const s3Url = await presignAndUpload(
          file,
          "verificationVideo",
          "video",
        );
        setFormData((prev) => ({ ...prev, verificationVideo: s3Url }));
        setUploadedFileNames((prev) => ({
          ...prev,
          verificationVideo: file.name,
        }));
        toast.success("Video uploaded");
      } catch (err) {
        console.error(err);
        setFieldErrors((prev) => ({
          ...prev,
          verificationVideo: "Please upload again Verification Video.",
        }));
      } finally {
        e.target.value = "";
      }
    })();
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    setFieldErrors({});
    setUploadingStatus({
      headshot_image: false,
      resume: false,
      security_guard_license: false,
      driver_license: false,
      firewatch_certificate: false,
      verificationVideo: false,
    });
    setUploadedFileNames({
      headshot_image: "",
      resume: "",
      security_guard_license: "",
      driver_license: "",
      firewatch_certificate: "",
      verificationVideo: "",
    });

    // Clear all file input refs
    if (resumeInputRef.current) resumeInputRef.current.value = null;
    if (imageInputRef.current) imageInputRef.current.value = null;
    if (verificationVideoInputRef.current)
      verificationVideoInputRef.current.value = null;
    Object.values(refs).forEach((ref) => {
      if (ref.current) ref.current.value = null;
    });
  };

  const handleCodeChange = (e) => {
    setSelectedCode(e.target.value);
  };

  const handleCountryChange = (e) => {
    const countryIsoCode = e.target.value;
    setSelectedCountry(countryIsoCode);
    clearFieldError("country");
    clearFieldError("state");
    clearFieldError("city");

    const selectedCountryData = countries.find(
      (c) => c.isoCode === countryIsoCode,
    );
    if (selectedCountryData) {
      setSelectedCode(`+${selectedCountryData.phonecode}`);
    } else {
      setSelectedCode("");
    }

    if (countryIsoCode === "US") {
      const usStates = Object.entries(US_STATE_CITY_DATA).map(
        ([stateName, stateData]) => ({
          isoCode: stateData.short_code,
          name: stateName,
        }),
      );
      setStates(usStates);
      console.log("Number of US states:", usStates.length);
      console.log(
        "US States list:",
        usStates.map((state) => state.name),
      );
    } else {
      const statesList = State.getStatesOfCountry(countryIsoCode);
      setStates(statesList);
    }

    setSelectedState("");
    setCities([]);
    setSelectedCity("");
  };

  const handleStateChange = (e) => {
    const stateIsoCode = e.target.value;
    setSelectedState(stateIsoCode);
    clearFieldError("state");
    clearFieldError("city");

    if (selectedCountry === "US") {
      const stateName = states.find((s) => s.isoCode === stateIsoCode)?.name;
      const citiesList = US_STATE_CITY_DATA[stateName]?.cities || [];
      setCities(citiesList.map((city) => ({ name: city })));
    } else {
      const citiesList = City.getCitiesOfState(selectedCountry, stateIsoCode);
      setCities(citiesList);
    }

    setSelectedCity("");
  };

  const handleCityChange = (e) => {
    setSelectedCity(e.target.value);
    clearFieldError("city");
  };

  const isValidEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    const errors = {};
    let isValid = true;

    if (!formData.email?.trim()) {
      errors.email = "Email is required.";
      isValid = false;
    } else {
      const email = formData.email.trim();

      // Simple email format check
      if (!isValidEmail(email)) {
        errors.email =
          "Please enter a valid email address (e.g., name@domain.com).";
        isValid = false;
      }
    }
    // Phone validation
    const phoneDigitsOnly = formData.phone.replace(/\D/g, "");

    if (!/^\d{10}$/.test(phoneDigitsOnly)) {
      errors.phone = "Cell phone number must be exactly 10 digits.";
      isValid = false;
    }

    const countryName =
      countries.find((c) => c.isoCode === selectedCountry)?.name || "";

    // US/Canada phone validation
    if (
      selectedCode === "+1" ||
      countryName === "United States" ||
      countryName === "Canada"
    ) {
      const firstDigit = phoneDigitsOnly.charAt(0);
      if (!/[2-9]/.test(firstDigit)) {
        errors.phone = "US/Canada numbers must start with a digit between 2-9.";
        isValid = false;
      }
    }

    //   else if (selectedCode === "+44" || countryName === "United Kingdom") {
    //   if (phoneDigitsOnly.length !== 10) {
    //     errors.phone = "UK mobile numbers must be 10 digits.";
    //     isValid = false;
    //   }
    // }

    // First Name validation
    if (!formData.firstName?.trim()) {
      errors.firstName = "First Name is required.";
      isValid = false;
    } else {
      // Check if firstName contains only letters, spaces, hyphens, apostrophes, and periods
      if (!/^[a-zA-Z\s\-'.]+$/.test(formData.firstName)) {
        errors.firstName =
          "First Name can only contain letters, spaces, hyphens, and apostrophes.";
        isValid = false;
      }

      // Check minimum length
      if (formData.firstName.trim().length < 2) {
        errors.firstName = "First Name must be at least 2 characters.";
        isValid = false;
      }

      // Check maximum length
      if (formData.firstName.length > 50) {
        errors.firstName = "First Name must not exceed 50 characters.";
        isValid = false;
      }
    }

    // Last Name validation
    if (!formData.lastName?.trim()) {
      errors.lastName = "Last Name is required.";
      isValid = false;
    } else {
      // Check if lastName contains only letters, spaces, hyphens, apostrophes, and periods
      if (!/^[a-zA-Z\s\-'.]+$/.test(formData.lastName)) {
        errors.lastName =
          "Last Name can only contain letters, spaces, hyphens, and apostrophes.";
        isValid = false;
      }

      // Check minimum length
      if (formData.lastName.trim().length < 2) {
        errors.lastName = "Last Name must be at least 2 characters.";
        isValid = false;
      }

      // Check maximum length
      if (formData.lastName.length > 50) {
        errors.lastName = "Last Name must not exceed 50 characters.";
        isValid = false;
      }
    }

    // Full Name validation (for acknowledgment)
    if (!formData.fullName?.trim()) {
      errors.fullName = "Full Name is required.";
      isValid = false;
    } else {
      // Check if fullName contains only letters, spaces, hyphens, apostrophes, and periods
      if (!/^[a-zA-Z\s\-'.]+$/.test(formData.fullName)) {
        errors.fullName =
          "Full Name can only contain letters, spaces, hyphens, and apostrophes.";
        isValid = false;
      }

      // Check minimum length
      if (formData.fullName.trim().length < 3) {
        errors.fullName = "Full Name must be at least 3 characters.";
        isValid = false;
      }
    }

    // Street Address validation
    if (!formData.address?.trim()) {
      errors.address = "Street Address is required.";
      isValid = false;
    } else {
      // Check if address contains only allowed characters: letters, numbers, spaces, commas, periods, hyphens, #, /
      if (!/^[a-zA-Z0-9\s,.\-#/]+$/.test(formData.address)) {
        errors.address =
          "Street Address can only contain letters, numbers, spaces, commas, periods, hyphens, #, and /.";
        isValid = false;
      }
    }

    // License Number validation
    if (!formData.license_number?.trim()) {
      errors.license_number = "License Number is required.";
      isValid = false;
    } else {
      // Check if license number contains only alphanumeric characters
      if (!/^[a-zA-Z0-9]+$/.test(formData.license_number)) {
        errors.license_number =
          "License Number must contain only letters and numbers (no special characters).";
        isValid = false;
      }

      // Optional: Add minimum length validation
      if (formData.license_number.length < 3) {
        errors.license_number =
          "License Number must be at least 3 characters long.";
        isValid = false;
      }
    }

    // Expiration Date validation
    if (!formData.expiration_date) {
      errors.expiration_date = "Expiration Date is required.";
      isValid = false;
    } else {
      const selectedDate = new Date(formData.expiration_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        errors.expiration_date =
          "Expiration date cannot be in the past. Please select a current or future date.";
        isValid = false;
      }
    }

    if (!formData.zipCode?.trim()) {
      errors.zipCode = "Zip Code is required.";
      isValid = false;

      if (countryName === "United States") {
        const usZipRegex = /^\d+$/;
        if (!usZipRegex.test(formData.zipCode)) {
          errors.zipCode = "US ZIP Code must contain only numbers.";
          isValid = false;
        }
      }
    }

    // Resume validation
    if (!formData.resume) {
      errors.resume = "Resume file is required.";
      isValid = false;
    }

    // Headshot validation
    if (!formData.images || formData.images.length === 0) {
      errors.headshot = "HeadShot Image is required.";
      isValid = false;
    }

    // Security Guard License validation
    if (
      !securityLicenseOptional &&
      (!formData.security_guard_license ||
        (typeof formData.security_guard_license === "object" &&
          !formData.security_guard_license.s3_url))
    ) {
      errors.security_guard_license = "Security Guard License is required.";
      isValid = false;
    }

    // Driver License validation
    if (
      !formData.driver_license ||
      (typeof formData.driver_license === "object" &&
        !formData.driver_license.s3_url)
    ) {
      errors.driver_license = "Driver License is required.";
      isValid = false;
    }

    // Verification Video validation
    if (!formData.verificationVideo) {
      errors.verificationVideo = "Verification Video is required.";
      isValid = false;
    }

    // Required text fields validation
    const requiredFields = [
      "email",
      "firstName",
      "lastName",
      "address",
      "zipCode",
      "howHeard",
      "onCallAcknowledge",
      "hasSmartphone",
      "canRespondAlerts",
      "hasSecurityLicense",
      "canPassBackgroundCheck",
      "hasReliableTransport",
      "unarmed",
      "armed",
      "english_language",
      "gender",
      "race",
      "fullName",
      "license_number",
      "expiration_date",
    ];

    requiredFields.forEach((field) => {
      if (!formData[field]?.trim()) {
        errors[field] = `This field is required.`;
        isValid = false;
      }
    });

    // Country, state, city validation
    if (!selectedCountry) {
      errors.country = "Please select a country.";
      isValid = false;
    }
    if (!selectedState) {
      errors.state = "Please select a state.";
      isValid = false;
    }
    if (!selectedCity) {
      errors.city = "Please select a city.";
      isValid = false;
    }

    // Privacy acceptance validation
    if (!formData.privacyAccepted) {
      errors.privacyAccepted = "You must accept the privacy policy.";
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const scrollToFirstError = () => {
    const firstErrorField = Object.keys(fieldErrors)[0];
    if (firstErrorField) {
      let element = null;

      // Special handling for specific fields
      if (firstErrorField === "phone") {
        element = document.getElementById("phone");
      } else if (firstErrorField === "zipCode") {
        element = document.getElementById("zipCode");
      } else if (firstErrorField === "license_number") {
        element = document.querySelector('[name="license_number"]');
      } else if (firstErrorField === "expiration_date") {
        element = document.getElementById("expiration_date");
      } else if (firstErrorField === "firstName") {
        element = document.getElementById("firstName");
      } else if (firstErrorField === "lastName") {
        element = document.getElementById("lastName");
      } else if (firstErrorField === "fullName") {
        element = document.getElementById("fullName");
      } else if (firstErrorField === "address") {
        element = document.getElementById("address");
      } else if (firstErrorField === "email") {
        element = document.getElementById("email");
      } else {
        // Try to find by ID first, then by name, then by specific selectors
        element =
          document.getElementById(firstErrorField) ||
          document.querySelector(`[name="${firstErrorField}"]`) ||
          document.querySelector(`[id="${firstErrorField}"]`);
      }

      // Special handling for document upload fields using refs
      if (!element) {
        if (firstErrorField === "headshot" && headshotRef.current) {
          element = headshotRef.current;
        } else if (
          firstErrorField === "security_guard_license" &&
          securityLicenseRef.current
        ) {
          element = securityLicenseRef.current;
        } else if (
          firstErrorField === "driver_license" &&
          driverLicenseRef.current
        ) {
          element = driverLicenseRef.current;
        } else if (
          firstErrorField === "verificationVideo" &&
          verificationVideoRef.current
        ) {
          element = verificationVideoRef.current;
        }
      }

      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        // Try to focus on the element if it's focusable
        if (typeof element.focus === "function") {
          element.focus();
        }
      }
    }
  };

  const capitalizeFirstLetter = (name) => {
    if (!name) return "";
    // Just capitalize first letter, keep rest as user typed
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      scrollToFirstError();
      return;
    }

    const countryName =
      countries.find((c) => c.isoCode === selectedCountry)?.name || "";
    const stateName =
      states.find((s) => s.isoCode === selectedState)?.isoCode || "";
    const cityName = cities.find((c) => c.name === selectedCity)?.name || "";
    const capitalizedFirstName = capitalizeFirstLetterOnly(formData.firstName);
    const capitalizedFullName = capitalizeEachWordFirstLetter(
      formData.fullName,
    );

    const formPayload = new FormData();

    // Append form data fields
    formPayload.append("email", formData.email);
    formPayload.append("s3_guard_id", formData.email);
    formPayload.append("first_name", capitalizedFirstName);
    formPayload.append("last_name", formData.lastName);
    formPayload.append("street_address", formData.address);
    formPayload.append("city", cityName);
    formPayload.append("country", countryName);
    formPayload.append("state", stateName);
    formPayload.append("zip_code", formData.zipCode);
    formPayload.append("cell_phone", `${selectedCode}${formData.phone}`);
    formPayload.append("referral", formData.howHeard);
    formPayload.append("on_call", formData.onCallAcknowledge);
    formPayload.append("smartphone", formData.hasSmartphone);
    formPayload.append("job_alerts", formData.canRespondAlerts);
    formPayload.append("license", formData.hasSecurityLicense);
    formPayload.append("background", formData.canPassBackgroundCheck);
    formPayload.append("transport", formData.hasReliableTransport);
    formPayload.append("unarmed", formData.unarmed);
    formPayload.append("armed", formData.armed);
    formPayload.append("english_language", formData.english_language);
    formPayload.append("gender", formData.gender);
    formPayload.append("ethnicity", formData.race);
    formPayload.append("disability_status", formData.disabilityStatus);
    formPayload.append("full_name", capitalizedFullName);
    formPayload.append("privacy_consent", formData.privacyAccepted);
    formPayload.append("veteran_status", formData.veteranStatus);
    formPayload.append("expiration_date", formData.expiration_date);
    formPayload.append("license_number", formData.license_number);

    // Append files or S3 URLs to FormData
    if (formData.resume) {
      if (typeof formData.resume === "string") {
        formPayload.append("resume_s3_url", formData.resume);
      } else {
        formPayload.append("resume", formData.resume);
      }
    }

    if (formData.images && formData.images.length > 0) {
      const head = formData.images[0];
      if (typeof head === "string") {
        formPayload.append("headshot_image_s3_url", head);
      } else {
        formPayload.append("headshot_image", head);
      }
    }

    if (formData.verificationVideo) {
      if (typeof formData.verificationVideo === "string") {
        formPayload.append(
          "verification_video_s3_url",
          formData.verificationVideo,
        );
      } else {
        formPayload.append("verification_video", formData.verificationVideo);
      }
    }

    // driver_license
    if (formData.driver_license) {
      if (formData.driver_license.s3_url) {
        formPayload.append(
          "driver_license_s3_url",
          formData.driver_license.s3_url,
        );
      } else if (
        formData.driver_license.files &&
        formData.driver_license.files.length > 0
      ) {
        formPayload.append("driver_license", formData.driver_license.files[0]);
      }
    }

    // security_guard_license
    if (formData.security_guard_license) {
      if (formData.security_guard_license.s3_url) {
        formPayload.append(
          "security_guard_license_s3_url",
          formData.security_guard_license.s3_url,
        );
      } else if (
        formData.security_guard_license.files &&
        formData.security_guard_license.files.length > 0
      ) {
        formPayload.append(
          "security_guard_license",
          formData.security_guard_license.files[0],
        );
      }
    }

    // firewatch_certificate
    if (formData.firewatch_certificate) {
      if (formData.firewatch_certificate.s3_url) {
        formPayload.append(
          "firewatch_certificate_s3_url",
          formData.firewatch_certificate.s3_url,
        );
      } else if (
        formData.firewatch_certificate.files &&
        formData.firewatch_certificate.files.length > 0
      ) {
        formPayload.append(
          "firewatch_certificate",
          formData.firewatch_certificate.files[0],
        );
      }
    }

    try {
      setFastguardLoading(true);
      const response = await dispatch(submitForm(formPayload));

      const payload = response.payload || {};
      const status = response.meta?.requestStatus;

      if (status === "fulfilled") {
        toast.success(payload.msg || "Form submitted successfully!");
        handleCancel();
        setSelectedCountry("");
        setSelectedState("");
        setSelectedCity("");
      } else {
        const errorMessage =
          typeof payload === "string"
            ? payload
            : payload.error || "Failed to submit form. Please try again.";
        console.error("Form submit error:", errorMessage);
        toast.error(errorMessage);
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("An error occurred while submitting the form.");
    } finally {
      setFastguardLoading(false);
    }
  };

  const handleImageUpload = async (e, documentKey = "headshot_image") => {
    if (!formData.email?.trim()) {
      setFieldErrors((prev) => ({
        ...prev,
        email: "Please enter email first.",
      }));
      e.target.value = null;
      scrollToEmailField();
      return;
    }

    clearFieldError(
      documentKey === "headshot_image" ? "headshot" : documentKey,
    );

    const files = Array.from(e.target.files);
    const maxSizeInBytes = 2 * 1024 * 1024; // 2MB max
    const allowedExtensions = /\.(jpg|jpeg)$/i;

    if (!files.length) return;

    setUploadingStatus((prev) => ({
      ...prev,
      [documentKey]: true,
    }));

    try {
      const filtered = files.filter((file) => {
        if (!allowedExtensions.test(file.name)) {
          setFieldErrors((prev) => ({
            ...prev,
            [documentKey === "headshot_image" ? "headshot" : documentKey]:
              `Please upload in JPG, JPEG formats.`,
          }));
          return false;
        }
        if (file.size > maxSizeInBytes) {
          setFieldErrors((prev) => ({
            ...prev,
            [documentKey === "headshot_image" ? "headshot" : documentKey]:
              `Please upload ${file.name} under 2 MB.`,
          }));
          return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        return;
      }

      const processedFiles = filtered;
      const previews = processedFiles.map((file) => URL.createObjectURL(file));

      if (documentKey === "headshot_image") {
        try {
          const s3Url = await presignAndUpload(
            processedFiles[0],
            "headshot_image",
            "headshot-image",
          );
          setFormData((prev) => ({
            ...prev,
            images: [s3Url],
            imagePreviews: previews,
            originalImageNames: processedFiles.map((item) => item.name),
          }));
          setUploadedFileNames((prev) => ({
            ...prev,
            headshot_image: processedFiles[0].name,
          }));
          toast.success("Headshot uploaded");
        } catch (err) {
          console.error(err);
          setFieldErrors((prev) => ({
            ...prev,
            headshot: "Please upload again Headshot Image.",
          }));
        }
      } else {
        const folderMap = {
          security_guard_license: "security-guard-license-image",
          driver_license: "driver-license-image",
          firewatch_certificate: "firewatch-certificate-image",
        };
        const folderName = folderMap[documentKey] || "documents";
        try {
          const s3Url = await presignAndUpload(
            processedFiles[0],
            documentKey,
            folderName,
          );
          setFormData((prev) => ({
            ...prev,
            [documentKey]: {
              s3_url: s3Url,
              previews,
              originalNames: processedFiles.map((item) => item.name),
            },
          }));
          setUploadedFileNames((prev) => ({
            ...prev,
            [documentKey]: processedFiles[0].name,
          }));

          toast.success(`${documentKey.replace(/_/g, " ")} uploaded`);
        } catch (err) {
          console.error(err);
          const documentNames = {
            security_guard_license: "Security Guard License",
            driver_license: "Driver License",
            firewatch_certificate: "Firewatch Certificate",
          };
          setFieldErrors((prev) => ({
            ...prev,
            [documentKey]: `Please upload again ${documentNames[documentKey] || "Document"}.`,
          }));
        }
      }
    } catch (error) {
      console.error("Error while uploading image(s):", error);
      toast.error("Failed to upload image(s). Please try again.");
    } finally {
      setUploadingStatus((prev) => ({
        ...prev,
        [documentKey]: false,
      }));
      e.target.value = "";
    }
  };

  const activeUploadKey =
    Object.entries(uploadingStatus).find(
      ([, isUploading]) => isUploading,
    )?.[0] || null;
  const isAnyDocumentUploading = Boolean(activeUploadKey);
  const uploadMessageMap = {
    resume: "Uploading Resume..",
    headshot_image: "Uploading Headshot Image..",
    security_guard_license: "Uploading Security Guard License..",
    driver_license: "Uploading Driver License..",
    firewatch_certificate: "Uploading Firewatch Certificate..",
    verificationVideo: "Uploading Verification Video..",
  };
  const activeUploadMessage =
    uploadMessageMap[activeUploadKey] || "Uploading document...";

  // Error display component
  const FieldError = ({ field }) => {
    return fieldErrors[field] ? (
      <div className="text-danger small mt-1" style={{ fontSize: "12px" }}>
        {fieldErrors[field]}
      </div>
    ) : null;
  };

  return (
    <>
      {fastguardLoading && (
        <div className="loader-overlay">
          <div className="loader"></div>
        </div>
      )}
      <ToastContainer position="top-right" autoClose={3000} />

      <div
        className="d-flex align-items-center justify-content-center min-vh-100 bg-light quote-form-wrapper"
        style={{
          transition: "filter 0.2s ease",
        }}
      >
        {!loading ? (
          <form
            onSubmit={handleSubmit}
            className="py-5 px-4 shadow bg-white rounded quote-form"
            style={{ width: "80vw", maxWidth: "1000px" }}
          >
            <header className="mb-5">
              <a className="d-inline-block" style={{ maxWidth: "232px" }}>
                <img src={logo} alt="Logo" className="img-fluid" />
              </a>
            </header>
            <label className="form-label text-dark fw-medium">
              Security Guard Armed/Unarmed
            </label>

            <div className="row mb-3">
              <div className="col-md-12 mb-3">
                <label
                  htmlFor="email"
                  className="form-label text-danger fw-medium small"
                >
                  Email*
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className={`form-control border-danger ${fieldErrors.email ? "is-invalid" : ""}`}
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  maxLength="255"
                  required
                />
                <FieldError field="email" />
                {!fieldErrors.email &&
                  formData.email &&
                  isValidEmail(formData.email) && (
                    <small
                      className="text-success"
                      style={{ fontSize: "11px" }}
                    >
                      ✓ Valid email
                    </small>
                  )}
              </div>
            </div>

            <div className="card p-3 mb-4 doc-upload-card">
              <h6 className="mb-1 fw-semibold">
                Upload Your Resume / CV <span className="text-danger">*</span>
              </h6>
              <p className="text-muted mb-3" style={{ fontSize: "14px" }}>
                Documents must be in one of the following formats:{" "}
                <strong>DOC, DOCX, PDF</strong> and less than{" "}
                <strong>2MB</strong>.
              </p>

              <input
                type="file"
                ref={resumeInputRef}
                style={{ display: "none" }}
                onChange={handleFileChange}
                accept=".doc,.docx,.pdf"
              />

              <div className="d-flex flex-wrap gap-2 align-items-center">
                <button
                  type="button"
                  className={`btn btn-light d-flex align-items-center ${
                    formData.resume ? "border-success" : "border"
                  }`}
                  onClick={() => openFilePicker(resumeInputRef)}
                  disabled={uploadingStatus.resume}
                  style={{
                    borderColor: formData.resume ? "#198754" : undefined,
                    borderWidth: formData.resume ? "2px" : "1px",
                  }}
                >
                  {uploadingStatus.resume ? (
                    <ThreeDot
                      variant="pulsate"
                      color="#32cd32"
                      size="small"
                      text="Uploading"
                      textColor="#181515"
                    />
                  ) : (
                    <>
                      <FaUpload className="me-2" />
                      My computer
                    </>
                  )}
                </button>
                {(uploadingStatus.resume || uploadedFileNames.resume) && (
                  <span
                    className={
                      uploadingStatus.resume ? "text-muted" : "text-success"
                    }
                    style={{ fontSize: "12px" }}
                  >
                    {uploadingStatus.resume
                      ? "Uploading..."
                      : `Selected: ${uploadedFileNames.resume}`}
                  </span>
                )}
              </div>
              <FieldError field="resume" />
            </div>

            <div className="col-md-12 d-flex justify-content-start">
              <div className="col-md-3 pb-3 mr-5">
                <label htmlFor="license_number" className="form-label">
                  Driving License Number<span className="text-danger">*</span>
                </label>
                <input
                  name="license_number"
                  id="license_number"
                  className={`form-control ${fieldErrors.license_number ? "is-invalid" : ""}`}
                  value={formData.license_number}
                  onChange={handleChange}
                  placeholder="Enter Driving license number"
                  maxLength="50"
                  required
                />
                <FieldError field="license_number" />
              </div>

              <div className="col-md-3 pb-3">
                <label htmlFor="expiration_date" className="form-label">
                  Expiration Date<span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  id="expiration_date"
                  name="expiration_date"
                  className={`form-control border-danger ${fieldErrors.expiration_date ? "is-invalid" : ""}`}
                  value={formData.expiration_date}
                  onChange={handleChange}
                  required
                />
                <FieldError field="expiration_date" />
              </div>
            </div>

            <div className="card p-3 mb-4">
              <h6 className="mb-1 fw-semibold">
                Documents & Credentials: (Please upload each of the documents /
                images (JPG, JPEG formats only, max 2MB) requested below if you
                have the certifications. Failing to do so may delay or deny
                processing of your application)
              </h6>

              <input
                type="file"
                ref={imageInputRef}
                accept=".jpg,.jpeg,image/jpeg"
                style={{ display: "none" }}
                onChange={(e) => handleImageUpload(e)}
              />

              {Object.entries(refs).map(([key, ref]) => (
                <input
                  key={key}
                  type="file"
                  accept=".jpg,.jpeg,image/jpeg"
                  ref={ref}
                  style={{ display: "none" }}
                  onChange={(e) => handleImageUpload(e, key)}
                />
              ))}

              <div
                className="d-flex flex-column gap-3 mt-2"
                style={{ width: "100%" }}
              >
                <div className="doc-upload-row">
                  <button
                    ref={headshotRef}
                    type="button"
                    className={`btn btn-light d-flex align-items-center doc-upload-btn ${
                      formData.images && formData.images.length > 0
                        ? "border-success"
                        : "border-danger"
                    }`}
                    onClick={() => openFilePicker(imageInputRef)}
                    style={{
                      filter: uploadingStatus.headshot_image
                        ? "blur(2px)"
                        : "none",
                      pointerEvents: uploadingStatus.headshot_image
                        ? "none"
                        : "auto",
                      opacity: uploadingStatus.headshot_image ? 0.8 : 1,
                      border:
                        formData.images && formData.images.length > 0
                          ? "2px solid #198754"
                          : fieldErrors.headshot
                            ? "2px solid #dc3545"
                            : "1px solid #dc3545",
                      boxShadow:
                        formData.images && formData.images.length > 0
                          ? "0 0 0 0.2rem rgba(25, 135, 84, 0.25)"
                          : fieldErrors.headshot
                            ? "0 0 0 0.2rem rgba(220, 53, 69, 0.25)"
                            : "none",
                    }}
                  >
                    <FaUpload className="me-2" />
                    {uploadingStatus.headshot_image ? (
                      <ThreeDot
                        variant="pulsate"
                        color="#32cd32"
                        size="small"
                        text="Uploading"
                        textColor="#181515"
                      />
                    ) : (
                      <>
                        Upload HeadShot Image{" "}
                        <span className="text-danger">*</span>
                      </>
                    )}
                  </button>

                  <div className="d-flex flex-column doc-upload-text">
                    {uploadingStatus.headshot_image && (
                      <span className="text-muted" style={{ fontSize: "12px" }}>
                        Uploading...
                      </span>
                    )}
                    {formData.images && formData.images.length > 0 && (
                      <span
                        className="text-success d-flex align-items-center"
                        style={{ fontSize: "12px" }}
                      >
                        Selected:{" "}
                        {uploadedFileNames.headshot_image ||
                          (formData.originalImageNames &&
                          formData.originalImageNames[0]
                            ? formData.originalImageNames[0]
                            : "Document uploaded")}
                      </span>
                    )}
                  </div>
                </div>
                <FieldError field="headshot" />

                <div className="doc-upload-row">
                  <button
                    ref={securityLicenseRef}
                    type="button"
                    className={`btn btn-light d-flex align-items-center doc-upload-btn ${
                      formData.security_guard_license &&
                      formData.security_guard_license.s3_url
                        ? "border-success"
                        : fieldErrors.security_guard_license
                          ? "border-danger"
                          : securityLicenseOptional
                            ? "border-secondary"
                            : "border-danger"
                    }`}
                    onClick={() => openFilePicker(refs.security_guard_license)}
                    style={{
                      filter: uploadingStatus.security_guard_license
                        ? "blur(2px)"
                        : "none",
                      pointerEvents: uploadingStatus.security_guard_license
                        ? "none"
                        : "auto",
                      opacity: uploadingStatus.security_guard_license ? 0.8 : 1,
                      border:
                        formData.security_guard_license &&
                        formData.security_guard_license.s3_url
                          ? "2px solid #198754"
                          : fieldErrors.security_guard_license
                            ? "2px solid #dc3545"
                            : securityLicenseOptional
                              ? "1px solid #6c757d"
                              : "1px solid #dc3545",
                      boxShadow:
                        formData.security_guard_license &&
                        formData.security_guard_license.s3_url
                          ? "0 0 0 0.2rem rgba(25, 135, 84, 0.25)"
                          : fieldErrors.security_guard_license
                            ? "0 0 0 0.2rem rgba(220, 53, 69, 0.25)"
                            : "none",
                    }}
                  >
                    <FaUpload className="me-2" />
                    {uploadingStatus.security_guard_license ? (
                      <ThreeDot
                        variant="pulsate"
                        color="#32cd32"
                        size="small"
                        text="Uploading"
                        textColor="#181515"
                      />
                    ) : (
                      <>
                        Upload Security Guard License{" "}
                        {!securityLicenseOptional && (
                          <span className="text-danger">*</span>
                        )}
                      </>
                    )}
                  </button>

                  <div className="d-flex flex-column doc-upload-text">
                    {uploadingStatus.security_guard_license && (
                      <span className="text-muted" style={{ fontSize: "12px" }}>
                        Uploading...
                      </span>
                    )}
                    <div className="form-check mb-1">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="securityLicenseOptional"
                        name="securityLicenseOptional"
                        checked={securityLicenseOptional}
                        onChange={handleChange}
                      />
                      <label
                        className="form-check-label"
                        htmlFor="securityLicenseOptional"
                        style={{ fontSize: "12px" }}
                      >
                        Note: Mark if Security Guard License is not required in
                        your state
                      </label>
                    </div>

                    {formData.security_guard_license &&
                      formData.security_guard_license.s3_url && (
                        <span
                          className="text-success d-flex align-items-center"
                          style={{ fontSize: "12px" }}
                        >
                          Selected:{" "}
                          {uploadedFileNames.security_guard_license ||
                            (formData.security_guard_license.originalNames &&
                            formData.security_guard_license.originalNames[0]
                              ? formData.security_guard_license.originalNames[0]
                              : "Document uploaded")}
                        </span>
                      )}
                  </div>
                </div>
                {!securityLicenseOptional && (
                  <FieldError field="security_guard_license" />
                )}

                <div className="doc-upload-row">
                  <button
                    ref={driverLicenseRef}
                    type="button"
                    className={`btn btn-light d-flex align-items-center doc-upload-btn ${
                      formData.driver_license && formData.driver_license.s3_url
                        ? "border-success"
                        : fieldErrors.driver_license
                          ? "border-danger"
                          : "border-danger"
                    }`}
                    onClick={() => openFilePicker(refs.driver_license)}
                    style={{
                      filter: uploadingStatus.driver_license
                        ? "blur(2px)"
                        : "none",
                      pointerEvents: uploadingStatus.driver_license
                        ? "none"
                        : "auto",
                      opacity: uploadingStatus.driver_license ? 0.8 : 1,
                      border:
                        formData.driver_license &&
                        formData.driver_license.s3_url
                          ? "2px solid #198754"
                          : fieldErrors.driver_license
                            ? "2px solid #dc3545"
                            : "1px solid #dc3545",
                      boxShadow:
                        formData.driver_license &&
                        formData.driver_license.s3_url
                          ? "0 0 0 0.2rem rgba(25, 135, 84, 0.25)"
                          : fieldErrors.driver_license
                            ? "0 0 0 0.2rem rgba(220, 53, 69, 0.25)"
                            : "none",
                    }}
                  >
                    <FaUpload className="me-2" />
                    {uploadingStatus.driver_license ? (
                      <ThreeDot
                        variant="pulsate"
                        color="#32cd32"
                        size="small"
                        text="Uploading"
                        textColor="#181515"
                      />
                    ) : (
                      <>
                        Upload Driver License{" "}
                        <span className="text-danger">*</span>
                      </>
                    )}
                  </button>

                  <div className="d-flex flex-column doc-upload-text">
                    {uploadingStatus.driver_license && (
                      <span className="text-muted" style={{ fontSize: "12px" }}>
                        Uploading...
                      </span>
                    )}
                    {formData.driver_license &&
                      formData.driver_license.s3_url && (
                        <span
                          className="text-success d-flex align-items-center"
                          style={{ fontSize: "12px" }}
                        >
                          Selected:{" "}
                          {formData.driver_license.originalNames &&
                          formData.driver_license.originalNames[0]
                            ? uploadedFileNames.driver_license ||
                              formData.driver_license.originalNames[0]
                            : "Document uploaded"}
                        </span>
                      )}
                  </div>
                </div>
                <FieldError field="driver_license" />

                <div className="doc-upload-row">
                  <button
                    type="button"
                    className={`btn btn-light d-flex align-items-center doc-upload-btn ${
                      formData.firewatch_certificate &&
                      formData.firewatch_certificate.s3_url
                        ? "border-success"
                        : "border"
                    }`}
                    onClick={() => openFilePicker(refs.firewatch_certificate)}
                    style={{
                      filter: uploadingStatus.firewatch_certificate
                        ? "blur(2px)"
                        : "none",
                      pointerEvents: uploadingStatus.firewatch_certificate
                        ? "none"
                        : "auto",
                      opacity: uploadingStatus.firewatch_certificate ? 0.8 : 1,
                      border:
                        formData.firewatch_certificate &&
                        formData.firewatch_certificate.s3_url
                          ? "2px solid #198754"
                          : "1px solid #dee2e6",
                      boxShadow:
                        formData.firewatch_certificate &&
                        formData.firewatch_certificate.s3_url
                          ? "0 0 0 0.2rem rgba(25, 135, 84, 0.25)"
                          : "none",
                    }}
                  >
                    <FaUpload className="me-2" />
                    {uploadingStatus.firewatch_certificate ? (
                      <ThreeDot
                        variant="pulsate"
                        color="#32cd32"
                        size="small"
                        text="Uploading"
                        textColor="#181515"
                      />
                    ) : (
                      <>Upload Firewatch Certificate</>
                    )}
                  </button>

                  <div className="d-flex flex-column doc-upload-text">
                    {uploadingStatus.firewatch_certificate && (
                      <span className="text-muted" style={{ fontSize: "12px" }}>
                        Uploading...
                      </span>
                    )}
                    {formData.firewatch_certificate &&
                      formData.firewatch_certificate.s3_url && (
                        <span
                          className="text-success d-flex align-items-center"
                          style={{ fontSize: "12px" }}
                        >
                          Selected:{" "}
                          {uploadedFileNames.firewatch_certificate ||
                            (formData.firewatch_certificate.originalNames &&
                            formData.firewatch_certificate.originalNames[0]
                              ? formData.firewatch_certificate.originalNames[0]
                              : "Document uploaded")}
                        </span>
                      )}
                  </div>
                </div>

                <input
                  type="file"
                  ref={verificationVideoInputRef}
                  accept=".mp4,.mov,.hevc,video/*"
                  style={{ display: "none" }}
                  onChange={handleVideoChange}
                />

                <div className="doc-upload-row dcsd">
                  <button
                    ref={verificationVideoRef}
                    type="button"
                    className={`btn btn-light d-flex align-items-center doc-upload-btn ${
                      formData.verificationVideo
                        ? "border-success"
                        : "border-danger"
                    }`}
                    onClick={() => openFilePicker(verificationVideoInputRef)}
                    style={{
                      filter: uploadingStatus.verificationVideo
                        ? "blur(2px)"
                        : "none",
                      pointerEvents: uploadingStatus.verificationVideo
                        ? "none"
                        : "auto",
                      opacity: uploadingStatus.verificationVideo ? 0.8 : 1,
                      border: formData.verificationVideo
                        ? "2px solid #198754"
                        : fieldErrors.verificationVideo
                          ? "2px solid #dc3545"
                          : "1px solid #dc3545",
                      boxShadow: formData.verificationVideo
                        ? "0 0 0 0.2rem rgba(25, 135, 84, 0.25)"
                        : fieldErrors.verificationVideo
                          ? "0 0 0 0.2rem rgba(220, 53, 69, 0.25)"
                          : "none",
                    }}
                  >
                    <FaUpload className="me-2" />
                    {uploadingStatus.verificationVideo ? (
                      <ThreeDot
                        variant="pulsate"
                        color="#32cd32"
                        size="small"
                        text="Uploading"
                        textColor="#181515"
                      />
                    ) : (
                      <>
                        Upload Verification Video{" "}
                        <span className="text-danger">*</span>
                      </>
                    )}
                  </button>

                  <div className="d-flex flex-column doc-upload-text">
                    {uploadingStatus.verificationVideo && (
                      <span className="text-muted" style={{ fontSize: "12px" }}>
                        Uploading...
                      </span>
                    )}
                    {(formData.verificationVideo ||
                      uploadedFileNames.verificationVideo) && (
                      <span
                        className="text-success"
                        style={{ fontSize: "12px" }}
                      >
                        Selected:{" "}
                        {uploadedFileNames.verificationVideo ||
                          "Document uploaded"}
                      </span>
                    )}
                  </div>
                </div>
                <FieldError field="verificationVideo" />

                <div className="mt-2">
                  <a
                    href="#"
                    onClick={toggleVideoInstructions}
                    className="text-primary text-decoration-underline"
                    style={{ fontSize: "14px" }}
                  >
                    Click here to read instructions for creating your video
                  </a>

                  {showVideoInstructions && (
                    <div className="card mt-3 p-4 bg-light border">
                      <div className="mb-2">
                        <p className="mb-3">
                          Please record a front-facing video (15–30 seconds)
                          while wearing a black button-up shirt or a black
                          3-button polo.
                        </p>
                        <p className="mb-2 fw-semibold">
                          In the video, you MUST:
                        </p>
                        <ul
                          style={{
                            listStyleType: "disc",
                            paddingLeft: "20px",
                            marginBottom: "0",
                          }}
                        >
                          <li>Say your full name</li>
                          <li>
                            Say how many years of security experience you have
                          </li>
                          <li>
                            Show your security license on camera and mention the
                            license type
                          </li>
                          <li>
                            Make sure the video is front-facing (camera directly
                            facing you)
                          </li>
                          <li>
                            Upload the video in one of the allowed formats: MP4
                            or MOV
                          </li>
                          <li>The video should be less than 5MB</li>
                        </ul>
                      </div>
                    </div>
                  )}

                  <div
                    className="mt-3 p-3 rounded"
                    style={{
                      backgroundColor: "#e7f7ed",
                      color: "#1f5133",
                    }}
                  >
                    <p className="mb-0" style={{ fontSize: "14px" }}>
                      <strong>Note:</strong> Please upload all required
                      documents and the verification video correctly. Do not
                      upload unnecessary or incorrect files. If the wrong
                      documents are uploaded, your application may be rejected.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-3 mb-4">
              <h6 className="fw-bold">Contact Information</h6>
              <div className="row g-3 mt-2">
                <div className="col-md-3">
                  <label htmlFor="firstName" className="form-label">
                    First Name<span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    className={`form-control border-danger ${fieldErrors.firstName ? "is-invalid" : ""}`}
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="Enter first name"
                    maxLength="100"
                    required
                  />
                  <FieldError field="firstName" />
                  {!fieldErrors.firstName && formData.firstName && (
                    <small className="text-muted" style={{ fontSize: "11px" }}>
                      Only letters, spaces, and hyphens allowed
                    </small>
                  )}
                </div>
                <div className="col-md-3">
                  <label htmlFor="lastName" className="form-label">
                    Last Name<span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    className={`form-control border-danger ${fieldErrors.lastName ? "is-invalid" : ""}`}
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Enter last name"
                    maxLength="100"
                    required
                  />
                  <FieldError field="lastName" />
                  {!fieldErrors.lastName && formData.lastName && (
                    <small className="text-muted" style={{ fontSize: "11px" }}>
                      Only letters, spaces, and hyphens allowed
                    </small>
                  )}
                </div>
                <div className="col-md-3">
                  <label htmlFor="address" className="form-label">
                    Street Address<span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    className={`form-control border-danger ${fieldErrors.address ? "is-invalid" : ""}`}
                    value={formData.address}
                    onChange={handleChange}
                    maxLength="255"
                    required
                  />
                  <FieldError field="address" />
                </div>
                <div className="col-md-3">
                  <label htmlFor="country" className="form-label">
                    Country<span className="text-danger">*</span>
                  </label>
                  <select
                    id="country"
                    name="country"
                    className={`form-select border-danger ${fieldErrors.country ? "is-invalid" : ""}`}
                    value={selectedCountry}
                    onChange={handleCountryChange}
                    required
                  >
                    <option value="">Select Country</option>
                    {countries.map((country) => (
                      <option key={country.isoCode} value={country.isoCode}>
                        {country.name}
                      </option>
                    ))}
                  </select>
                  <FieldError field="country" />
                </div>

                <div className="col-md-3">
                  <label htmlFor="state" className="form-label">
                    State<span className="text-danger">*</span>
                  </label>
                  <select
                    id="state"
                    name="state"
                    className={`form-select border-danger ${fieldErrors.state ? "is-invalid" : ""}`}
                    value={selectedState}
                    onChange={handleStateChange}
                    required
                    disabled={!selectedCountry}
                  >
                    <option value="">Select State</option>
                    {states.map((state) => (
                      <option key={state.isoCode} value={state.isoCode}>
                        {state.name}
                      </option>
                    ))}
                  </select>
                  <FieldError field="state" />
                </div>

                <div className="col-md-3">
                  <label htmlFor="city" className="form-label">
                    City<span className="text-danger">*</span>
                  </label>
                  <select
                    id="city"
                    name="city"
                    className={`form-select border-danger ${fieldErrors.city ? "is-invalid" : ""}`}
                    value={selectedCity}
                    onChange={handleCityChange}
                    required
                    disabled={!selectedState}
                  >
                    <option value="">Select City</option>
                    {cities.map((city) => (
                      <option key={city.name || city} value={city.name || city}>
                        {city.name || city}
                      </option>
                    ))}
                  </select>
                  <FieldError field="city" />
                </div>
                <div className="col-md-3">
                  <label htmlFor="zipCode" className="form-label">
                    Zip Code<span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    id="zipCode"
                    name="zipCode"
                    className={`form-control border-danger ${fieldErrors.zipCode ? "is-invalid" : ""}`}
                    value={formData.zipCode}
                    onChange={handleChange}
                    maxLength="15"
                    required
                  />
                  <FieldError field="zipCode" />
                </div>
                <div className="col-md-3">
                  <label htmlFor="phone" className="form-label">
                    Cell Phone<span className="text-danger">*</span>
                  </label>
                  <div className="d-flex">
                    <div className="col-md-4">
                      <select
                        id="countryCode"
                        name="countryCode"
                        className="form-control border-danger"
                        value={selectedCode}
                        onChange={handleCodeChange}
                        required
                        disabled
                      >
                        <option value="">Code</option>
                        {countries.map((country) => (
                          <option
                            key={country.isoCode}
                            value={`+${country.phonecode}`}
                          >
                            (+{country.phonecode})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-8 mx-1">
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        className={`form-control border-danger ${fieldErrors.phone ? "is-invalid" : ""}`}
                        value={formData.phone}
                        inputMode="numeric"
                        pattern="\d{10}"
                        maxLength="10"
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <FieldError field="phone" />
                </div>

                <div className="col-md-3"></div>
              </div>
            </div>

            <div className="card p-3 mb-4">
              <h6 className="fw-bold">Referral Information</h6>
              <div className="row g-3 mt-2">
                <label
                  htmlFor="howHeard"
                  className="form-label text-danger fw-medium small"
                >
                  How did you hear about us? *
                </label>
                <select
                  id="howHeard"
                  name="howHeard"
                  className={`form-select border-danger ${fieldErrors.howHeard ? "is-invalid" : ""}`}
                  value={formData.howHeard}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select...</option>
                  <option value="Advertisement">Advertisement</option>
                  <option value="Employee Referral">Employee Referral</option>
                  <option value="Job Board">Job Board</option>
                  <option value="Social Media">Social Media</option>
                  <option value="Website">Our Website</option>
                  <option value="Other">Other</option>
                </select>
                <FieldError field="howHeard" />
              </div>
            </div>

            <div className="card p-3 mb-4">
              <h6 className="fw-bold">Additional Information</h6>
              {[
                {
                  label: "Do you acknowledge this position is ON CALL?*",
                  name: "onCallAcknowledge",
                },
                {
                  label: "Do you currently own and use a smartphone?*",
                  name: "hasSmartphone",
                },
                {
                  label:
                    "Are you available and willing to promptly respond to job alerts, specifically within a 4-hour timeframe?*",
                  name: "canRespondAlerts",
                },
                {
                  label:
                    "Do you hold a valid security guard license as required for professional security work?*",
                  name: "hasSecurityLicense",
                },
                {
                  label:
                    "Are you eligible to successfully pass a comprehensive background check as part of the employment screening process?*",
                  name: "canPassBackgroundCheck",
                },
                {
                  label: "Do you have a reliable mode of transportation?*",
                  name: "hasReliableTransport",
                },
                {
                  label:
                    "Do you hold a valid Unarmed security guard license as required for professional security work?*",
                  name: "unarmed",
                },
                {
                  label:
                    "Do you hold a valid Armed security guard license as required for professional security work?*",
                  name: "armed",
                },
                {
                  label: "Are you proficient in speaking English?*",
                  name: "english_language",
                },
              ].map((q) => (
                <div className="pb-3" key={q.name}>
                  <p className="text-muted mb-1" style={{ fontSize: "12px" }}>
                    {q.label}
                  </p>
                  <select
                    name={q.name}
                    id={q.name}
                    className={`form-select border-danger ${fieldErrors[q.name] ? "is-invalid" : ""}`}
                    value={formData[q.name]}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select...</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                  <FieldError field={q.name} />
                </div>
              ))}
            </div>

            <div className="card p-3 mb-4">
              <h6 className="fw-bold">Privacy Policy</h6>
              <p>
                By clicking the checkbox below, you agree to the terms of our
                privacy policy.
              </p>

              <button
                type="button"
                className="btn btn-link text-primary d-block mb-2 p-0 text-start"
                onClick={openModal}
              >
                Click here to read our Privacy Policy
              </button>

              {showModal && (
                <div
                  className="modal-backdrop-blur"
                  style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100vw",
                    height: "100vh",
                    backdropFilter: "blur(6px)",
                    backgroundColor: "rgba(0, 0, 0, 0.4)",
                    zIndex: 1040,
                  }}
                  onClick={closeModal}
                >
                  <div
                    className="modal show fade d-block"
                    tabIndex="-1"
                    role="dialog"
                  >
                    <div className="modal-dialog modal-lg" role="document">
                      <div className="modal-content">
                        <div
                          className="modal-body"
                          style={{
                            maxHeight: "80vh",
                            overflowY: "auto",
                            scrollbarWidth: "none",
                            msOverflowStyle: "none",
                          }}
                        >
                          <div classname="modal_cnt">
                            <h3>
                              Fast Guard Service - Candidate Privacy Notice
                            </h3>
                            <p>
                              Fast Guard Service is committed to respecting your
                              online privacy and recognize your need for
                              appropriate protection and management of any
                              personally identifiable information ("Personal
                              Information") you share with us.
                            </p>
                            <p>
                              Fast Guard Service is a “data controller”. This
                              means that we are responsible for deciding how we
                              hold and use personal information about you. This
                              privacy notice makes you aware of how and why your
                              personal data will be used, namely for the
                              purposes of the Fast Guard Service employment
                              recruitment process, and how long it will usually
                              be retained for. It provides you with certain
                              information that must be provided under the
                              General Data Protection Regulation ((EU)
                              2016/679).
                            </p>
                            <h4>Data protection principles</h4>
                            <ul>
                              <li>
                                We will comply with data protection law and
                                principles, which means that your data will be:
                              </li>
                              <li>
                                Used lawfully, fairly and in a transparent way.
                              </li>
                              <li>
                                Collected only for valid purposes that we have
                                clearly explained to you and not used in any way
                                that is incompatible with those purposes.
                              </li>
                              <li>
                                Relevant to the purposes we have told you about
                                and limited only to those purposes.
                              </li>
                              <li>Accurate and kept up to date.</li>
                              <li>
                                Kept only as long as necessary for the purposes
                                we have told you about.
                              </li>
                              <li>Kept securely.</li>
                            </ul>
                            <h3>The kind of information we hold about you</h3>
                            <p>
                              In connection with your application for work with
                              us, we will collect, store, and use the following
                              categories of personal information about you:
                            </p>
                            <ul>
                              <li>
                                The information you have provided to us in your
                                curriculum vitae and cover letter.
                              </li>
                              <li>
                                The information you have provided on our
                                application form, including name, title,
                                address, telephone number, personal email
                                address, employment history, qualifications.
                              </li>
                              <li>
                                Any information you provide to us during an
                                interview.
                              </li>
                            </ul>
                            <h4>How is your personal information collected?</h4>
                            <h5>
                              We collect personal information about candidates
                              from the following sources:
                            </h5>
                            <ul>
                              <li>You, the candidate.</li>
                              <li>
                                Recruitment agencies and vendors we have agreed
                                terms in place with
                              </li>
                              <li>Professional networking profile</li>
                              <li>Employees and others who refer you to us</li>
                            </ul>
                            <h4>How we will use information about you?</h4>
                            <p>
                              We will use the personal information we collect
                              about you to:
                            </p>
                            <ul>
                              <li>
                                Assess your skills, qualifications, and
                                suitability for the role.
                              </li>
                              <li>
                                Carry out background and reference checks, where
                                applicable.
                              </li>
                              <li>
                                Communicate with you about the recruitment
                                process.
                              </li>
                              <li>
                                Keep records related to our hiring processes.
                              </li>
                              <li>
                                Comply with legal or regulatory requirements.
                              </li>
                            </ul>
                            <p>
                              We also need to process your personal information
                              to decide whether to enter into a contract of
                              employment with you.
                            </p>
                            <p>
                              Having received your CV, cover letter and/or your
                              application form, we will then process that
                              information to decide whether you meet the basic
                              requirements to be screened by our in-house
                              recruitment team for the role. If you do, we will
                              decide whether your application is strong enough
                              to invite you for an interview, be it by
                              telephone, in person or other electronic means. If
                              we decide to engage you for an interview, we will
                              use the information you provide to us at the
                              interview to decide whether to offer you the role.
                              If we decide to offer you the role, we will then
                              take up references before confirming your
                              appointment.
                            </p>

                            <h4>If you fail to provide personal information</h4>
                            <p>
                              If you fail to provide information when requested,
                              which is necessary for us to consider your
                              application (such as evidence of qualifications or
                              work history), we will not be able to process your
                              application successfully and we will not be able
                              to take your application further.
                            </p>

                            <h4>Automated decision-making</h4>
                            <p>
                              You will not be subject to decisions that will
                              have a significant impact on you based solely on
                              automated decision-making.
                            </p>

                            <h4>Data sharing With third parties</h4>
                            <p>
                              We will only share your personal information with
                              the following third parties for the purposes of
                              processing your application; this may involve
                              sharing your information with other companies
                              within our ownership group, if we consider they
                              may have other relevant vacancies and only if you
                              consent to such sharing.
                            </p>
                            <p>
                              All our third-party service providers and other
                              entities in the group are required to take
                              appropriate security measures to protect your
                              personal information in line with our policies. We
                              do not allow our third-party service providers to
                              use your personal data for their own purposes. We
                              only permit them to process your personal data for
                              specified purposes and in accordance with our
                              instructions.
                            </p>

                            <h4>Data security</h4>
                            <p>
                              We have put in place appropriate security measures
                              to prevent your personal information from being
                              accidentally lost, used or accessed in an
                              unauthorised way, altered or disclosed. In
                              addition, we limit access to your personal
                              information to those employees, agents,
                              contractors and other third parties who have a
                              business need-to-know. They will only process your
                              personal information on our instructions and they
                              are subject to a duty of confidentiality.
                            </p>
                            <p>
                              We have put in place procedures to deal with any
                              suspected data security breach and will notify you
                              and any applicable regulator of a suspected breach
                              where we are legally required to do so.
                            </p>

                            <h4>
                              Data retention (how long will you use my
                              information for)
                            </h4>
                            <p>
                              We will retain your personal information for a
                              period of X years after we have communicated to
                              you our decision about whether to appoint you to
                              the role. We will retain your personal information
                              so that we can make you aware of any suitable
                              alternative roles that arise during this period.
                            </p>
                            <p>
                              We further retain your personal information for
                              that period so that we can show, in the event of a
                              legal claim, that we have not discriminated
                              against candidates on prohibited grounds and that
                              we have conducted the recruitment exercise in a
                              fair and transparent way. After this period, we
                              will securely destroy your personal information in
                              accordance with applicable laws and regulations.
                            </p>
                            <p>
                              If you would prefer that we did not retain your
                              personal information, you can notify us at any
                              time and we will delete your personal information.
                            </p>

                            <h4>
                              Rights of access, correction, erasure, and
                              restriction
                            </h4>
                            <p>
                              Under certain circumstances, by law you have the
                              right to:
                            </p>
                            <ul>
                              <li>
                                Request access to your personal information
                                (commonly known as a “data subject access
                                request”). This enables you to receive a copy of
                                the personal information we hold about you and
                                to check that we are lawfully processing it.
                              </li>
                              <li>
                                Request correction of the personal information
                                that we hold about you. This enables you to have
                                any incomplete or inaccurate information we hold
                                about you corrected.
                              </li>
                              <li>
                                Request erasure of your personal information.
                                This enables you to ask us to delete or remove
                                personal information where there is no good
                                reason for us continuing to process it. You also
                                have the right to ask us to delete or remove
                                your personal information where you have
                                exercised your right to object to processing
                                (see below).
                              </li>
                              <li>
                                Object to processing of your personal
                                information where we are relying on a legitimate
                                interest (or those of a third party) and there
                                is something about your particular situation
                                which makes you want to object to processing on
                                this ground. You also have the right to object
                                where we are processing your personal
                                information for direct marketing purposes.
                              </li>
                              <li>
                                Request the restriction of processing of your
                                personal information. This enables you to ask us
                                to suspend the processing of personal
                                information about you, for example if you want
                                us to establish its accuracy or the reason for
                                processing it.
                              </li>
                            </ul>

                            <h4>Right to withdraw consent</h4>
                            <p>
                              When you applied for this role, you provided
                              consent to us processing your personal information
                              for the purposes of the recruitment exercise. You
                              have the right to withdraw your consent for
                              processing for that purpose at any time.
                            </p>
                            <p>
                              To withdraw your consent, please contact the
                              Recruitment Manager. Once we have received
                              notification that you have withdrawn your consent,
                              we will no longer process your application and,
                              subject to our policies, we will dispose of your
                              personal data securely.
                            </p>

                            <h4>Data protection officer</h4>
                            <p>
                              We have appointed a data protection officer (DPO)
                              to oversee compliance with this privacy notice. If
                              you have any questions about this privacy notice
                              or how we handle your personal information, please
                              contact the DPO by email, at{" "}
                              <a href="mailto:privacy@FastGuardService.com">
                                privacy@FastGuardService.com
                              </a>
                              .
                            </p>
                            <p>
                              You have the right to make a complaint at any time
                              to the Information Commissioner’s Office (ICO),
                              the UK supervisory authority for data protection
                              issues.
                            </p>
                          </div>
                          <div className="modal-footer">
                            <button
                              type="button"
                              className="btn btn-secondary"
                              onClick={closeModal}
                            >
                              Close
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-check">
                <input
                  className={`form-check-input border-danger ${fieldErrors.privacyAccepted ? "is-invalid" : ""}`}
                  type="checkbox"
                  id="privacyAccepted"
                  name="privacyAccepted"
                  checked={formData.privacyAccepted}
                  onChange={handleChange}
                  required
                />
                <label
                  className="form-check-label text-danger"
                  htmlFor="privacyAccepted"
                >
                  I have read the terms of the privacy policy and consent to the
                  processing of my information
                </label>
              </div>
              <FieldError field="privacyAccepted" />
            </div>

            <div className="card p-3 mb-4">
              <h6 className="fw-bold">Voluntary Self-Identification</h6>
              <p>
                Qualified resume submissions are considered for employment
                without regard to race, religion, sex, national origin, marital
                status, sexual orientation, veteran status, or disability.
                Completion of this form is <strong>VOLUNTARY</strong> and your
                failure to complete it will <strong>NOT</strong> preclude you
                from employment consideration. This information will be kept in
                a confidential file separate from your resume.
              </p>
              <div className="row col-md-12">
                <div className="col-md-6 mb-3">
                  <label
                    htmlFor="gender"
                    className="form-label text-danger text-uppercase small"
                  >
                    Gender / Género*
                  </label>
                  <select
                    className={`form-select border-danger ${fieldErrors.gender ? "is-invalid" : ""}`}
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select...</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="not_disclosed_gender">
                      I choose Not To Disclose
                    </option>
                  </select>
                  <FieldError field="gender" />
                </div>
                <div className="col-md-6 mb-3">
                  <label
                    htmlFor="race"
                    className="form-label text-danger text-center text-uppercase small"
                  >
                    Race/Ethnicity / Raza/Etnicidad *
                  </label>
                  <select
                    className={`form-select border-danger ${fieldErrors.race ? "is-invalid" : ""}`}
                    id="race"
                    name="race"
                    value={formData.race}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select...</option>
                    <option value="white">White</option>
                    <option value="black">Black or African American</option>
                    <option value="hispanic">Hispanic or Latino</option>
                    <option value="asian">Asian</option>
                    <option value="native">
                      American Indian or Alaska Native
                    </option>
                    <option value="other">Other</option>
                    <option value="not_disclosed_race">
                      I choose Not To Disclose
                    </option>
                  </select>
                  <FieldError field="race" />
                </div>
                <div className="col-md-12 mb-4">
                  <div className="d-flex justify-content-between">
                    <a
                      href="#"
                      onClick={toggleDefinitions}
                      className="text-primary text-decoration-underline"
                    >
                      Click To View Race/Ethnicity Definitions
                    </a>
                    <a
                      href="#"
                      onClick={toggleDefinitions}
                      className="text-primary text-decoration-underline"
                    >
                      Haga clic para ver la raza / origen étnico Definiciones
                    </a>
                  </div>

                  {showDefinitions && (
                    <>
                      <div className="card mt-3 p-4 bg-light border">
                        <div className="mb-4">
                          <h5>Hispanic or Latino</h5>
                          <p>
                            A person of Cuban, Mexican, Puerto Rican, South or
                            Central American, or other Spanish culture or origin
                            regardless of race.
                          </p>

                          <h5>
                            American Indian or Alaska Native (Not Hispanic or
                            Latino)
                          </h5>
                          <p>
                            A person having origins in any of the original
                            peoples of North and South America (including
                            Central America), and who maintain tribal
                            affiliation or community attachment.
                          </p>

                          <h5>Asian (Not Hispanic or Latino)</h5>
                          <p>
                            A person having origins in any of the original
                            peoples of the Far East, Southeast Asia, or the
                            Indian Subcontinent, including Cambodia, China,
                            India, Japan, Korea, Malaysia, Pakistan, the
                            Philippines, Thailand, and Vietnam.
                          </p>

                          <h5>
                            Black or African American (Not Hispanic or Latino)
                          </h5>
                          <p>
                            A person having origins in any of the black racial
                            groups of Africa.
                          </p>

                          <h5>
                            Native Hawaiian or Other Pacific Islander (Not
                            Hispanic or Latino)
                          </h5>
                          <p>
                            A person having origins in any of the peoples of
                            Hawaii, Guam, Samoa, or other Pacific Islands.
                          </p>

                          <h5>White (Not Hispanic or Latino)</h5>
                          <p>
                            A person having origins in any of the original
                            peoples of Europe, the Middle East, or North Africa.
                          </p>

                          <h5>Two or More Races (Not Hispanic or Latino)</h5>
                          <p>
                            Persons who identify with two or more race/ethnic
                            categories named above.
                          </p>
                        </div>
                      </div>
                      <div className="card mt-3 p-4 bg-light border">
                        <div className="mb-4">
                          <h5>Hispano o Latino</h5>
                          <p>
                            Una persona de cultura Cubana, Mexicana,
                            Puertorriqueña, América del Sur o Central o de otra
                            cultura hispana u origen independiente de la raza.
                          </p>

                          <h5>
                            Indígena Americano o Nativo de Alaska (No Hispano o
                            Latino)
                          </h5>
                          <p>
                            Una persona con su origen en cualquiera de la gente
                            original de la América del Norte y del Sur
                            (incluyendo la América Central) y que mantenga una
                            afiliación tribal o asociación comunitaria.
                          </p>

                          <h5>Asiático ( No Hispano o Latino)</h5>
                          <p>
                            Una persona con su origen en cualquiera de la gente
                            del Oriente Medio, Sudeste Asiático o el
                            Subcontinente Indio incluyendo Cambodia, China,
                            India, Japón, Corea, Malasia, Pakistán, las Islas
                            Filipinas, Tailandia, y Vietnam.
                          </p>

                          <h5>
                            Negro o Americano Africano (No Hispano o Latino)
                          </h5>
                          <p>
                            Una persona con su origen en cualquiera de los
                            grupos raciales negros de África.
                          </p>

                          <h5>
                            Nativo del Hawái o de Otras Islas del Pacífico (No
                            Hispano o Latino)
                          </h5>
                          <p>
                            Una persona con su origen en cualquiera de la gente
                            de Hawái, Guam, Samoa, u otra Isla del Pacífico.
                          </p>

                          <h5>Blanco (No Hispano o Latino)</h5>
                          <p>
                            Una persona con su origen en personas de Europa,
                            Oriente Medio o África del Norte.
                          </p>

                          <h5>Dos o más razas (No Hispano o Latino)</h5>
                          <p>
                            Personas que se identifican con dos o más categorías
                            de raza/etnicidad mencionadas arriba.
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="card p-3 mb-4">
              <h6 className="fw-bold">Veteran Status</h6>
              {[
                { label: "YES I am a veteran", value: "yes", id: "veteranYes" },
                {
                  label: "NO I am not a veteran",
                  value: "no",
                  id: "veteranNo",
                },
                {
                  label: "I choose to not disclose",
                  value: "undisclosed",
                  id: "veteranUndisclosed",
                },
              ].map((option) => (
                <div className="form-check" key={option.id}>
                  <input
                    className="form-check-input border-dark"
                    type="checkbox"
                    id={option.id}
                    name="veteranStatusOption"
                    value={option.value}
                    checked={formData.veteranStatus === option.value}
                    onChange={handleChange}
                  />
                  <label
                    className="form-check-label text-danger"
                    htmlFor={option.id}
                  >
                    {option.label}
                  </label>
                </div>
              ))}
            </div>

            <div className="card p-3 mb-4">
              <h6 className="fw-bold">Disability Status</h6>
              {[
                {
                  labelText: "YES I have a disability",
                  value: "yes",
                  id: "disabilityYes",
                },
                {
                  labelText: "NO I do not have a disability",
                  value: "no",
                  id: "disabilityNo",
                },
                {
                  labelText: "I choose to not disclose",
                  value: "undisclosed_disability",
                  id: "disabilityUndisclosed",
                },
              ].map((option) => (
                <div className="form-check" key={option.id}>
                  <input
                    className="form-check-input"
                    type="radio"
                    name="disabilityStatus"
                    id={option.id}
                    value={option.value}
                    checked={formData.disabilityStatus === option.value}
                    onChange={handleChange}
                  />
                  <label className="form-check-label" htmlFor={option.id}>
                    <span className="text-danger">{option.labelText}</span>
                  </label>
                </div>
              ))}
            </div>

            <div className="card p-3 mb-4">
              <h6 className="fw-bold">Candidate Acknowledgment</h6>
              <p className="mb-2">
                The information that I am submitting in this application is true
                and correct. I understand that in the event of my employment by
                the Company, I shall be subject to dismissal if any information
                that I have given in this application is false or misleading or
                if I have failed to give any information herein requested,
                regardless of the time elapsed after discovery.
              </p>
              <p className="mb-3">
                I understand that nothing in this employment application, the
                granting of an interview or my subsequent employment with the
                Company is intended to create an employment contract between
                myself and the Company under which my employment could be
                terminated only for cause.
              </p>
              <div className="mb-3">
                <label
                  htmlFor="fullName"
                  className="form-label text-danger fw-semibold"
                >
                  Type Your Full Name Here*
                </label>
                <input
                  type="text"
                  className={`form-control border-danger ${fieldErrors.fullName ? "is-invalid" : ""}`}
                  id="fullName"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  maxLength="255"
                  required
                />
                <FieldError field="fullName" />
              </div>
            </div>
            <div>
              <div className="d-flex align-items-center gap-3">
                <div className="flex-shrink-0">
                  <p
                    className="text-primary cursor-pointer m-0"
                    onClick={() => setShowDisclaimer(true)}
                  >
                    Disclaimer – On-Call Job Policy
                  </p>
                </div>
              </div>
              <div className="flex-grow-1 d-flex justify-content-center gap-3">
                <button type="submit" className="btn btn-primary px-4">
                  Submit
                </button>
                <button
                  type="button"
                  className="btn btn-secondary px-4"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>

              {showDisclaimer && (
                <div
                  className="modal fade show"
                  style={{ display: "block", background: "rgba(0,0,0,0.5)" }}
                >
                  <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                      <div className="modal-header">
                        <h5 className="modal-title">
                          Disclaimer – On-Call Job Policy
                        </h5>
                        <button
                          type="button"
                          className="btn-close"
                          onClick={() => setShowDisclaimer(false)}
                        ></button>
                      </div>
                      <div className="modal-body">
                        <p>
                          <strong>An on-call job means:</strong>
                        </p>
                        <ul
                          style={{ listStyleType: "disc", paddingLeft: "20px" }}
                        >
                          <li>
                            You are not scheduled for fixed, regular hours like
                            a full-time or part-time employee.
                          </li>
                          <li>
                            The company may contact you only when work is needed
                            (for example, to cover a shift, handle an event, or
                            fill in for someone).
                          </li>
                          <li>
                            Work hours may be irregular and unpredictable — some
                            weeks you may be offered several shifts, while other
                            weeks you may not be offered any.
                          </li>
                          <li>
                            You are expected to be available and ready on short
                            notice, though the amount of notice depends on the
                            employer’s needs.
                          </li>
                          <li>
                            In security work, this often includes being called
                            for special events, emergency coverage, or
                            last-minute posts.
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </form>
        ) : (
          <Loader />
        )}
      </div>
    </>
  );
};

export default QuotationForm1;
