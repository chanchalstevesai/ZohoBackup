import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Loader from "../Component/Loader";
import CallAction from "../Screens/UserDetail/CallAction";
import ApprovedWatermark from "../Component/guard/ApprovedWatermark";
import GuardDetails from "../Component/guard/GuardDetails";
import {
  GetuserDetail,
  NotesDetailSubmit,
} from "../Networking/APIs/UserGetDetails";

export const ApprovedView = () => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const { userData } = useSelector((state) => state.userListSlice);

  const [note, setNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    dispatch(GetuserDetail({ id }));
  }, [dispatch, id]);

  useEffect(() => {
    if (userData?.notes) setNote(userData.notes);
  }, [userData]);

  const handleSaveNote = async () => {
    if (!note.trim()) {
      toast.warning("Note cannot be empty");
      return;
    }

    setSavingNote(true);

    try {
      await dispatch(
        NotesDetailSubmit({
          id: userData.id,
          notes: note,
        })
      ).unwrap();

      toast.success("Note saved");
    } catch (err) {
      toast.error(err.message);
    }

    setSavingNote(false);
  };

  if (!userData) return <Loader />;

  return (
    <div className="container-fluid position-relative">
      <ApprovedWatermark />
      <div className="row p-2 p-sm-3 p-md-4 bg-gradient-to-br from-[#fffbe6] to-[#f7e0b5] rounded-t-xl text-base">
        {/* LEFT SIDE FORM */}
        <div className="col-md-8">
          <div className="relative mb-4 text-left">
            <div
              className="card shadow-lg p-4"
              style={{ borderRadius: "12px", background: "#fffef9" }}
            >
              <div className="position-relative mb-2">
                
                {/* Heading */}
                <h4 className="text-center font-bold text-gray-900 mb-0 d-flex justify-content-center align-items-center">
                  <i className="bi bi-person-lines-fill me-2 text-warning"></i>
                  GUARD DETAILS
                </h4>
                {/* Right Side Actions */}
                <div
                  className="d-flex align-items-center gap-2"
                  style={{
                    position: "absolute",
                    right: "0",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                >
                  <button
                    className="btn btn-dark btn-sm"
                    onClick={() =>
                      window.open(
                        `https://crm.zoho.com/crm/org677245190/tab/Vendors/${userData.vendor_id}`,
                        "_blank"
                      )
                    }
                  >
                    Open in CRM
                  </button>
                  <i
                    className="bi bi-trash3-fill text-danger cursor-pointer"
                    style={{ fontSize: "1.4rem" }}
                    onClick={() => handleDeleteGuard(userData?.id)}
                    title="Delete Guard"
                  ></i>
                </div>
              </div>
              <hr className="w-50 mx-auto border-warning mt-2 mb-3" />
              <GuardDetails
                userData={userData}
                note={note}
                setNote={setNote}
                savingNote={savingNote}
                onSaveNote={handleSaveNote}
                setSelectedImage={setSelectedImage}
              />

              {/* Badge Section */}
              <div className="card mt-4">
                <div className="card-header fw-bold">
                  FAST GUARD BADGE ID
                </div>

                <div className="card-body text-center">
                  {userData?.guard_badge ? (
                    <img
                      src={userData.guard_badge}
                      alt="Badge"
                      style={{ maxWidth: "200px" }}
                    />
                  ) : (
                    <button className="btn btn-dark">
                      Create Badge ID
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* RIGHT SIDE CALL ACTION */}

        <div className="col-md-4">
          {userData?.call_actions !== null && (
            <CallAction
              userId={userData?.id}
              isAction={false}
            />
          )}
        </div>

      </div>
    </div>
  );
};
