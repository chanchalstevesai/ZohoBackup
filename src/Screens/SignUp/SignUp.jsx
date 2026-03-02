
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { signupUser } from "../../Networking/APIs/SignUpApi";
import { getMembers } from "../../Networking/APIs/MemberApi";
import { deleteMember } from "../../Networking/APIs/DeleteMemberApi";
import { FaEye, FaEyeSlash } from "react-icons/fa";

const SignUp = () => {
  const dispatch = useDispatch();
  const [form, setForm] = useState({ email: "", password: "" });
  const { list: members, loading } = useSelector((state) => state.members);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    dispatch(getMembers());
  }, [dispatch]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddMember = async (e) => {
    e.preventDefault();

    try {
      const cleanedForm = {
        ...form,
        email: form.email.trim().toLowerCase(),
        password: form.password.trim(),
      };

      const response = await dispatch(signupUser(cleanedForm)).unwrap();

      const successMessage = response?.msg || "Member added successfully!";
      alert(successMessage);
      setForm({ email: "", password: "" });
      dispatch(getMembers());
    } catch (error) {
      console.error("Signup failed:", error);
      const errorMessage = error?.msg || "Signup failed";
      alert(errorMessage);
    }
  };

  const handleDeleteMember = (id) => {
    if (window.confirm("Are you sure you want to delete this member?")) {
      dispatch(deleteMember(id)).then(() => {
        dispatch(getMembers());
      });
    }
  };
  
  const togglePassword = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <div className="p-2 p-sm-3 p-md-4 bg-gradient-to-br from-[#fffbe6] to-[#f7e0b5] min-h-screen "
    
    >
      <div
        className="container"
        style={{ maxWidth: "1000px", margin: "0 auto" }}
      >
        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
          <div className="card-body p-4 p-md-5">
            <h2 className="text-center text-black fw-bold mb-4" style={{ fontSize: "clamp(1.5rem, 5vw, 2rem)" }}>
              Add Member
            </h2>
            
            <form onSubmit={handleAddMember} autoComplete="off">
              <div className="row g-3">
                <div className="col-12 col-md-5">
                  <label className="form-label fw-semibold">Email :</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="form-control"
                    autoComplete="off"
                    style={{
                      padding: "10px",
                      borderRadius: "8px",
                      border: "1px solid #ddd",
                    }}
                  />
                </div>

                <div className="col-12 col-md-5 position-relative">
                  <label className="form-label fw-semibold">Password :</label>
                  <div className="position-relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter Password"
                      value={form.password}
                      onChange={handleChange}
                      required
                      className="form-control"
                      style={{
                        padding: "10px",
                        paddingRight: "40px",
                        borderRadius: "8px",
                        border: "1px solid #ddd",
                      }}
                    />
                    <span
                      onClick={togglePassword}
                      style={{
                        position: "absolute",
                        right: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                        color: "#888",
                        zIndex: 10,
                      }}
                    >
                      {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                    </span>
                  </div>
                </div>

                <div className="col-12 col-md-2 d-flex align-items-end">
                  <button
                    type="submit"
                    className="btn btn-primary w-100"
                    style={{ 
                      padding: "10px", 
                      borderRadius: "8px",
                      backgroundColor: "#d4a52e",
                      borderColor: "#d4a52e",
                      fontWeight: "600"
                    }}
                    onMouseOver={(e) => {
                      e.target.style.backgroundColor = "#b88d25";
                      e.target.style.borderColor = "#b88d25";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.backgroundColor = "#d4a52e";
                      e.target.style.borderColor = "#d4a52e";
                    }}
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-5">
              <h3 className="fw-bold mb-3" style={{ fontSize: "clamp(1.2rem, 4vw, 1.5rem)" }}>
                Members List
              </h3>
              
              {loading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-warning" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-2 text-muted">Loading members...</p>
                </div>
              ) : (
                <div className="card shadow-sm border-0 rounded-3">
                  {Array.isArray(members) && members.length > 0 ? (
                    <ul className="list-group list-group-flush">
                      {members.map((m, index) => (
                        <li
                          key={m.id}
                          className="list-group-item d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center p-3"
                          style={{
                            backgroundColor: index % 2 === 0 ? "#f8f9fa" : "white",
                            borderLeft: "none",
                            borderRight: "none",
                          }}
                        >
                          <div className="mb-2 mb-sm-0">
                            <span className="fw-semibold text-dark">{m.email}</span>
                          </div>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteMember(m.id)}
                            style={{
                              borderRadius: "6px",
                              padding: "5px 12px",
                            }}
                          >
                            <i className="bi bi-trash me-1"></i>
                            Delete
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-center py-5">
                      <img 
                        src="/no-data.png" 
                        alt="No members" 
                        style={{ width: "120px", opacity: 0.5 }}
                        onError={(e) => e.target.style.display = 'none'}
                      />
                      <p className="text-muted mt-3 mb-0">No members found. Add your first member above.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;