import React, { useEffect, useState, useCallback, useRef } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { IoArrowBack } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { ApprovedList, DeleteUserApi } from "../../Networking/APIs/ApprovedApi";
import { GetCountryStateApi } from "../../Networking/APIs/UserGetDetails";
import { GetuserDetail } from "../../Networking/APIs/UserGetDetails";

import Loader from "../../Component/Loader";
import NoData from "../../../Images/NoData.png";
import userImage from "../../../Images/userImage.jpg";

export const RecordTouch = () => {
  // const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.ApprovedSlice);
  const [isAnimated, setIsAnimated] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const navigate = useNavigate();

  const [total, setTotal] = useState("");

  const isFetchingRef = useRef(false);

  const fetchUsers = async (currentPage, reset = false) => {
    try {
      const params = {
        status: "record touched",
        page: currentPage,
      };

      if (search.trim()) params.name = search.trim();
      if (selectedCountry) params.country = selectedCountry;
      if (selectedState) params.state = selectedState;
      if (selectedCity) params.city = selectedCity;

      const response = await dispatch(ApprovedList({ params })).unwrap();

      setTotal(response.data.total);

      const res = response.data;

      if (!res.data || res.data.length === 0) {
        if (currentPage === 1) setUsers([]);
        setHasMore(false);
      } else {
        if (reset || currentPage === 1) {
          setUsers(res.data);
        } else {
          setUsers((prev) => [...prev, ...res.data]);
        }
        setHasMore(true);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
      if (currentPage === 1) setUsers([]);
      setHasMore(false);
    }
  };

  useEffect(() => {
    dispatch(
      GetCountryStateApi({
        status: "record touched",
        country: selectedCountry || "",
        state: selectedState || "",
      }),
    )
      .unwrap()
      .then((res) => {
        setCountries(res.countries || []);
        setStates(res.states || []);
        setCities(res.cities || []);
      })
      .catch(console.error);
  }, [dispatch, selectedCountry, selectedState]);

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchUsers(1, true);
  }, [search, selectedCountry, selectedState, selectedCity]);

  useEffect(() => {
    // only load the next page when page number increments beyond 1; the
    if (page > 1) {
      fetchUsers(page, page === 1);
    }
  }, [dispatch, page]);

  useEffect(() => {
    if (!loading && users.length > 0) {
      const timer = setTimeout(() => setIsAnimated(true), 100);
      return () => clearTimeout(timer);
    }
  }, [loading, users]);

  const debounce = (fn, delay) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  };

  const handleScroll = useCallback(
    debounce(() => {
      if (loading || !hasMore) return;

      const { scrollTop, clientHeight, scrollHeight } =
        document.documentElement;
      if (scrollTop + clientHeight + 50 >= scrollHeight) {
        setPage((prev) => prev + 1);
      }
    }, 300),
    [loading, hasMore],
  );

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const handleView = (userId) => {
    // dispatch(GetuserDetail({ id: userId }));
    navigate(`/RecordTouchView/${userId}`);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      setDeletingId(id);

      try {
        await dispatch(DeleteUserApi(id)).unwrap();

        setUsers((prevUsers) => prevUsers.filter((user) => user.id !== id));
        setTotal((prevTotal) => prevTotal - 1);
        setTimeout(() => {
          setPage(1);
          fetchUsers(1, true);
        }, 300);
      } catch (err) {
        console.error("Delete failed:", err);
      } finally {
        setDeletingId(null);
      }
    }
  };

  const handleSearchInput = useCallback(
    debounce((value) => {
      setSearch(value);
    }, 500),
    [],
  );

  const renderContent = () => {
    if (loading && page === 1) {
      return (
        <div className="d-flex justify-content-center mt-5">
          <Loader />
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center mt-5">
          <h4 className="text-danger">
            Failed to load data. Please try again later.
          </h4>
        </div>
      );
    }

    if (!users || users.length === 0) {
      return (
        <div className="d-flex flex-column align-items-center justify-content-center text-center mt-5">
          <img
            src={NoData}
            style={{ maxWidth: "300px" }}
            alt="No Data Found"
            className="img-fluid"
          />
          <h4 className="mt-3 text-muted">No Data Found</h4>
        </div>
      );
    }

    return (
      <>
        <div className={`row ${isAnimated ? "visible" : ""}`}>
          {users.map((user) => (
            <div
              className="col-lg-4 col-md-6 mb-4"
              key={user.id}
              id={`user-card-${user.id}`}
            >
              <div
                className="card approved_card card-hover shadow-sm h-100 border-0"
                style={{ borderRadius: "15px", cursor: "pointer" }}
                onClick={() => handleView(user.id)}
              >
                <div
                  className="card-body p-3 d-flex align-items-center justify-content-between"
                  style={{
                    background: "linear-gradient(145deg, #fffbe6, #fdf5d3)",
                    borderRadius: "15px",
                  }}
                >
                  <img
                    src={user.profile_image || userImage}
                    alt={`${user.first_name} ${user.last_name}`}
                    className="rounded-circle shadow-sm flex-shrink-0"
                    style={{
                      width: "65px",
                      height: "65px",
                      objectFit: "cover",
                      border: "3px solid #dc3545",
                    }}
                  />

                  <div className="ms-3 flex-grow-1">
                    <div className="d-flex justify-content-end mt-2">
                      <button
                        className="btn btn-sm btn-outline-danger"
                        style={{ padding: "0.1rem 0.3rem", fontSize: "0.9rem" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(user.id);
                        }}
                        disabled={deletingId === user.id}
                      >
                        {deletingId === user.id ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm me-1"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            Deleting...
                          </>
                        ) : (
                          <i className="bi bi-trash"></i>
                        )}
                      </button>
                    </div>
                    <h5 className="card-title fw-bold mb-1">
                      {user.first_name} {user.last_name}
                    </h5>
                    <p className="card-text small mt-2 mb-0 text-dark">
                      <i className="bi bi-building me-2 text-success"></i>
                      <span className="text-success fw-bold">{user.city}</span>
                      <br />
                      <i className="bi bi-geo-alt-fill me-2 text-success"></i>
                      <span className="text-success fw-bold">
                        {user.state}, {user.country || "N/A"}
                      </span>
                      <br />
                      <i className="bi bi-envelope-fill me-2 text-secondary"></i>
                      {user.email}
                      <br />
                      <i className="bi bi-telephone-fill me-2 text-secondary"></i>
                      {user.cell_phone}
                      <br />
                      <i className="bi bi-eye me-2 text-success"></i>
                      {user.status_change_by || "Null"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {loading && page > 1 && (
          <div className="d-flex justify-content-center my-3">
            <Loader />
          </div>
        )}

        {!hasMore && (
          <div className="text-center text-muted my-3">
            <small>No more data to load</small>
          </div>
        )}
      </>
    );
  };

  return (
    <div className="container mt-4 mb-5">
      <div className="text-center my-4">
        <h3 className="fw-bold text-dark">
          <i className="bi bi-record-circle me-2 text-danger"></i>
          Waiting for approval guards
        </h3>
        <hr style={{ borderTop: "2px solid #dc3545" }} />
      </div>

      <div className="row mb-4">
        <div className="col-md-3">
          <label className="form-label">Search</label>
          <input
            type="text"
            className="form-control shadow-sm"
            placeholder="Search name or email..."
            onChange={(e) => handleSearchInput(e.target.value)}
          />
        </div>

        <div className="col-md-3">
          <label className="form-label">Country</label>
          <select
            className="form-select"
            value={selectedCountry}
            onChange={(e) => {
              setSelectedCountry(e.target.value);
              setSelectedState("");
              setSelectedCity("");
            }}
          >
            <option value="">All Countries</option>
            {countries.map((c, i) => (
              <option key={i}>{c}</option>
            ))}
          </select>
        </div>

        <div className="col-md-3">
          <label className="form-label">State</label>
          <select
            className="form-select"
            value={selectedState}
            onChange={(e) => {
              setSelectedState(e.target.value);
              setSelectedCity("");
            }}
          >
            <option value="">All States</option>
            {states.map((s, i) => (
              <option key={i}>{s}</option>
            ))}
          </select>
        </div>

        <div className="col-md-3">
          <label className="form-label">City</label>
          <select
            className="form-select"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
          >
            <option value="">All Cities</option>
            {cities.map((ct, i) => (
              <option key={i}>{ct}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-3 d-flex align-items-center justify-content-between">
          <button
            onClick={() => navigate(-1)}
            className="btn btn-link p-0 text-black text-decoration-none d-flex align-items-center justify-content-center"
            style={{ width: "32px", height: "32px" }}
          >
            <IoArrowBack size={20} />
          </button>
        
        <div>
          <strong>Total: </strong> {total}
        </div>
      </div>

      {renderContent()}
    </div>
  );
};
