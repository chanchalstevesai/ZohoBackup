import React, { useEffect, useState } from "react";
import { BaseURl, Fastguard_IDForm } from "./Networking/APIs/NWconfig";
import { toast } from "react-toastify";
import Loader from "./Component/Loader";
import Cropper from "react-easy-crop";
import "react-easy-crop/react-easy-crop.css";
import heic2any from "heic2any";

const PassportUploadForm = ({ email, setShowBadgeModal, onBadgeCreated, headshotImage, fullName }) => {
  const [formData, setFormData] = useState({
    name: "",
    badge: "",
    date_new: "",
    expiry_new: "",
    email: "",
  });
  const [passportImage, setPassportImage] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [autoLoadedImage, setAutoLoadedImage] = useState(null);
  const [isAutoLoaded, setIsAutoLoaded] = useState(false);
  const [showCropModal, setShowCropModal] = useState(false);
  const [cropScale, setCropScale] = useState(1);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();
    const isHEIC = fileName.endsWith(".heic") || fileName.endsWith(".heif");

    if (isHEIC) {
      // Convert HEIC/HEIF to JPG
      heic2any({
        blob: file,
        toType: "image/jpeg",
      })
        .then((convertedBlob) => {
          // Create a new File object from the converted blob
          const jpgFile = new File([convertedBlob], file.name.replace(/\.(heic|heif)$/i, ".jpg"), {
            type: "image/jpeg",
          });
          setPassportImage(jpgFile);
          toast.info("HEIC/HEIF image converted to JPG format!");
        })
        .catch((error) => {
          console.error("Error converting HEIC/HEIF:", error);
          toast.error("Failed to convert HEIC/HEIF image. Please try another format.");
        });
    } else {
      setPassportImage(file);
    }
  };

  const fetchAndConvertHeadshot = async (imageUrl) => {
  setImageLoading(true);
  try {
    // Add mode + credentials + no extra headers
    const response = await fetch(imageUrl, {
      method: 'GET',
      mode: 'cors',           // still cors, but explicit
      cache: 'no-cache',      // avoid bad cached failures
      redirect: 'follow'
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const blob = await response.blob();
    const file = new File([blob], "headshot.jpg", { type: blob.type });

    setAutoLoadedImage(file);
    setPassportImage(file);
    setIsAutoLoaded(true);
    setImageLoading(false);
  } catch (error) {
    console.error("Error loading headshot:", error);
    toast.error("Failed to auto-load headshot image");
    setImageLoading(false);
  }
};

  const handleRemoveAutoLoadedImage = () => {
    setAutoLoadedImage(null);
    setPassportImage(null);
    setIsAutoLoaded(false);
    setShowCropModal(false);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  };

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleCropImage = async () => {
    if (!croppedAreaPixels) return;

    try {
      const image = new Image();
      image.src = URL.createObjectURL(passportImage);

      image.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = croppedAreaPixels.width;
        canvas.height = croppedAreaPixels.height;

        ctx.drawImage(
          image,
          croppedAreaPixels.x,
          croppedAreaPixels.y,
          croppedAreaPixels.width,
          croppedAreaPixels.height,
          0,
          0,
          croppedAreaPixels.width,
          croppedAreaPixels.height
        );

        canvas.toBlob((blob) => {
          const croppedFile = new File([blob], passportImage.name, {
            type: blob.type,
          });
          setPassportImage(croppedFile);
          setShowCropModal(false);
          setCrop({ x: 0, y: 0 });
          setZoom(1);
          setCroppedAreaPixels(null);
          toast.success("Image cropped successfully!");
        });
      };
    } catch (error) {
      toast.error("Error cropping image");
      console.error("Crop error:", error);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!passportImage) newErrors.passportImage = "Passport image is required";
    if (!formData.name) newErrors.name = "Name is required";
    if (!formData.badge) newErrors.badge = "Badge field is required";
    if (!formData.date_new) newErrors.date_new = "Issue date is required";
    if (!formData.expiry_new) newErrors.expiry_new = "Expiry date is required";

    if (formData.date_new && formData.expiry_new) {
      const issueDate = new Date(formData.date_new);
      const expiryDate = new Date(formData.expiry_new);
      if (issueDate > expiryDate) {
        newErrors.date_new = "Issue date cannot be after expiry date";
        newErrors.expiry_new = "Expiry date must be after issue date";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (email) {
      setFormData((prev) => ({ ...prev, email }));
    }
  }, [email]);

  useEffect(() => {
    if (fullName) {
      setFormData((prev) => ({ ...prev, name: fullName }));
    }
  }, [fullName]);

  useEffect(() => {
    if (headshotImage) {
      fetchAndConvertHeadshot(headshotImage);
    }
  }, [headshotImage]);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const formatDate = (inputDate) => {
      if (!inputDate) return "";
      const date = new Date(inputDate);
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = String(date.getFullYear()).slice(-2);
      return `${day}/${month}/${year}`;
    };

    const data = new FormData();
    data.append("passport_image", passportImage);
    data.append("name", formData.name.trim());
    data.append("badge", formData.badge.trim());
    data.append("date_new", formatDate(formData.date_new));
    data.append("expiry_new", formatDate(formData.expiry_new));
    data.append("email", formData.email.trim());

    try {
      setLoading(true);

      const response = await fetch(`${BaseURl}/${Fastguard_IDForm}`, {
        method: "POST",
        body: data,
      });

      const resJson = await response.json();
      setLoading(false);

      if (response.ok && (resJson.status === "success" || resJson.success)) {
        toast.success("Badge ID generated successfully!", {
          position: "top-right",
          autoClose: 2000,
        });

        if (resJson.guard_badge) {
          setImageBase64(resJson.guard_badge);
          setShowModal(true);
        } else {
          if (onBadgeCreated) {
            onBadgeCreated();
          }
          if (setShowBadgeModal) {
            setShowBadgeModal(false);
          }
        }

        setPassportImage(null);
        setFormData({
          name: "",
          badge: "",
          date_new: "",
          expiry_new: "",
          email: email,
        });
        setErrors({});
      } else {
        toast.error(resJson.message || "Form submission failed.", {
          position: "top-right",
          autoClose: 2500,
        });
      }
    } catch (error) {
      setLoading(false);
      console.error("Error submitting form:", error);
    }
  };

  const handleModalClose = () => {
    setShowModal(false);

    if (onBadgeCreated) {
      onBadgeCreated();
    }
    if (setShowBadgeModal) {
      setShowBadgeModal(false);
    }
  };

  const handleDownloadAndClose = () => {
    setShowModal(false);

    if (onBadgeCreated) {
      onBadgeCreated();
    }
    if (setShowBadgeModal) {
      setShowBadgeModal(false);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center mb-3 bg-light"
      style={{ background: "#fff" }}
    >
      {imageLoading ? (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "300px" }}>
          <div className="text-center">
            <Loader />
            <p className="text-muted mt-3">Loading headshot image...</p>
          </div>
        </div>
      ) : !loading ? (
        <div
          className={`col-md-12 bg-white p-3 rounded ${isAnimated ? "visible" : ""
            }`}
        >
          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <div className="mb-3">
              <label className="form-label fw-bold">Passport Image:</label>
              {passportImage ? (
                <div className="border rounded p-3 bg-light">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <span className="fw-bold text-success">
                      <i className="bi bi-check-circle me-2"></i>
                      {isAutoLoaded ? "Headshot Auto-loaded" : "Image Selected"}
                    </span>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => setShowCropModal(true)}
                        title="Crop Image"
                      >
                        <i className="bi bi-crop me-1"></i>Crop
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={handleRemoveAutoLoadedImage}
                      >
                        <i className="bi bi-x me-1"></i>Remove
                      </button>
                    </div>
                  </div>
                  <img
                    src={URL.createObjectURL(passportImage)}
                    alt="Selected Passport/Headshot"
                    className="img-fluid rounded"
                    style={{ maxHeight: "200px", objectFit: "cover" }}
                  />
                </div>
              ) : (
                <>
                  <input
                    type="file"
                    className="form-control"
                    onChange={handleFileChange}
                    accept="image/*,.heic,.heif"
                  />
                  {isAutoLoaded && !autoLoadedImage && (
                    <p className="text-muted small mt-2">
                      <i className="bi bi-info-circle me-1"></i>You can now select a file manually.
                    </p>
                  )}
                </>
              )}
              {errors.passportImage && (
                <div className="text-danger small">{errors.passportImage}</div>
              )}
            </div>

            <div className="row">
              <div className="col-md-6">
                <div className="mb-3">
                  <label className="form-label fw-bold">Name:</label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                  />
                  {errors.name && (
                    <div className="text-danger small">{errors.name}</div>
                  )}
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Issue Date:</label>
                  <input
                    type="date"
                    className="form-control"
                    name="date_new"
                    value={formData.date_new}
                    onChange={handleChange}
                  />
                  {errors.date_new && (
                    <div className="text-danger small">{errors.date_new}</div>
                  )}
                </div>
              </div>
              <div className="col-md-6">
                <div className="mb-3">
                  <label className="form-label fw-bold">Badge Type:</label>
                  <input
                    type="text"
                    className="form-control"
                    name="badge"
                    value={formData.badge}
                    onChange={handleChange}
                    placeholder="Enter badge type"
                  />
                  {errors.badge && (
                    <div className="text-danger small">{errors.badge}</div>
                  )}
                </div>
                <div className="mb-3">
                  <label className="form-label fw-bold">Expiry Date:</label>
                  <input
                    type="date"
                    className="form-control"
                    name="expiry_new"
                    value={formData.expiry_new}
                    onChange={handleChange}
                  />
                  {errors.expiry_new && (
                    <div className="text-danger small">{errors.expiry_new}</div>
                  )}
                </div>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">Email:</label>
              <input
                type="email"
                className="form-control"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled
              />
            </div>

            <hr className="text-warning" />
            <div className="text-center">
              <button
                type="submit"
                className="btn btn-warning px-5 rounded-pill fw-bold"
              >
                <i className="bi bi-upload me-2"></i>Submit
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="d-flex justify-content-center h-100vh">
          <Loader />
        </div>
      )}

      {!imageLoading && showCropModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          style={{ background: "rgba(0,0,0,0.5)" }}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered"
            role="document"
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Free Crop Image</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowCropModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div style={{ position: "relative", width: "100%", height: "400px" }}>
                  <Cropper
                    image={URL.createObjectURL(passportImage)}
                    crop={crop}
                    zoom={zoom}
                    aspect={1}
                    cropShape="rect"
                    showGrid={true}
                    onCropChange={setCrop}
                    onCropComplete={onCropComplete}
                    onZoomChange={setZoom}
                  />
                </div>
                <div className="mt-3">
                  <label className="form-label fw-bold">Zoom: {Math.round(zoom * 100)}%</label>
                  <input
                    type="range"
                    className="form-range"
                    min={1}
                    max={3}
                    step={0.1}
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCropModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleCropImage}
                >
                  <i className="bi bi-check me-1"></i>Apply Crop
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {!imageLoading && showModal && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          style={{ background: "rgba(0,0,0,0.5)" }}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered"
            role="document"
          >
            <div className="modal-content">
              <div className="modal-header d-flex justify-content-between">
                <h5 className="modal-title">Badge Created Successfully!</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={handleModalClose}
                ></button>
              </div>
              <div className="modal-body text-center">
                <img
                  src={imageBase64}
                  alt="Generated Badge"
                  className="img-fluid border p-2 mx-auto"
                  style={{ maxHeight: "400px" }}
                />
                <div className="mt-3">
                  <a
                    href={imageBase64}
                    download={`${formData.name || "badge"}.png`}
                    className="btn btn-success me-2"
                    onClick={handleDownloadAndClose}
                  >
                    <i className="bi bi-download me-1"></i> Download Badge
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PassportUploadForm;
