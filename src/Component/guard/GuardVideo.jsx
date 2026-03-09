
// const GuardVideo = ({ video }) => {
//   return (
//     <div className="card mb-3 shadow-sm border-0">
//       <div className="card-header bg-dark text-white fw-bold">
//         Verification Video
//       </div>

import { ClockFading } from "lucide-react";

//       <div className="card-body">
//         {video ? (
//           <div className="d-flex justify-content-center">
//             <video
//               src={video}
//               controls
//               style={{
//                 width: "100%",
//                 maxWidth: "400px",
//                 borderRadius: "10px",
//               }}
//             />
//           </div>
//         ) : (
//           <p className="text-center text-muted">
//             No verification video uploaded.
//           </p>
//         )}
//       </div>
//     </div>
//   );
// };

// export default GuardVideo;


const GuardVideo = ({ videoUrl }) => {
  console.log("videoUrl:", videoUrl);
  return (
    <div className="card mb-3 shadow-sm border-0">
      <div className="card-header bg-dark text-white fw-bold">
        <i className="bi bi-camera-video-fill me-2"></i>
        Verification Video
      </div>

      <div className="card-body">
        {videoUrl ? (
          <div className="d-flex justify-content-center">
            <video
              src={videoUrl}
              controls
              style={{
                width: "100%",
                maxWidth: "400px",
                maxHeight: "225px",
                borderRadius: "10px",
                boxShadow: "0 0.5rem 1rem rgba(0,0,0,0.15)",
                backgroundColor: "black",
              }}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        ) : (
          <p className="text-muted mb-0 text-center">
            No verification video uploaded.
          </p>
        )}
      </div>
    </div>
  );
};

export default GuardVideo;
