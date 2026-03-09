const ApprovedWatermark = () => {
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%) rotate(-30deg)",
        opacity: 0.2,
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      <img
        src="/approved.png"
        alt="Approved"
        style={{ width: "400px", maxWidth: "80vw" }}
      />
    </div>
  );
};

export default ApprovedWatermark;
