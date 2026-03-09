
const GuardImages = ({ userData, setSelectedImage }) => {
  const imageKeys = [
    "driver_license",
    "firewatch_certificate",
    "security_guard_license",
    "social_security_card",
  ];

  return (
    <div className="card mb-3 shadow-sm border-0">
      <div className="card-header bg-dark text-white fw-bold">
        All Uploaded Images
      </div>

      <div className="card-body row g-3">
        {imageKeys.map((key) => {
          const imageUrl = userData?.[key];
          if (!imageUrl) return null;

          return (
            <div className="col-md-3 text-center" key={key}>
              <p className="fw-bold text-capitalize">
                {key.replace(/_/g, " ")}
              </p>

              <img
                src={imageUrl}
                alt={key}
                className="img-thumbnail"
                style={{
                  height: "150px",
                  width: "220px",
                  objectFit: "cover",
                  cursor: "pointer",
                }}
                onClick={() => setSelectedImage(imageUrl)}
              />
            </div>
          );
        })}

        {userData?.images && (
          <div className="col-md-3 text-center">
            <p className="fw-bold">Headshot</p>

            <img
              src={userData.images}
              alt="Headshot"
              className="img-thumbnail"
              style={{
                height: "150px",
                width: "220px",
                objectFit: "cover",
                cursor: "pointer",
              }}
              onClick={() => setSelectedImage(userData.images)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default GuardImages;