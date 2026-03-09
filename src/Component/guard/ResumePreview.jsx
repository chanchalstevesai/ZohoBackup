import { getFileName } from "../../../utils/filePreview";


const ResumePreview = ({ userData, onPreviewResume }) => {
  return (
    <div className="card mb-3 shadow-sm border-0">
      <div className="card-header bg-secondary-subtle fw-bold">
        Resume Document
      </div>

      <div className="card-body">
        <div className="p-3 border rounded bg-light d-flex justify-content-between align-items-center">
          <div>
            {getFileName(userData?.resume) || "No resume uploaded"}
          </div>

          {userData?.resume && (
            <button
              className="btn btn-outline-primary btn-sm"
              onClick={() => onPreviewResume(userData)}
            >
              Preview
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumePreview;