import { useEffect, useState, useCallback, useRef } from "react";
import { useDispatch } from "react-redux";
import {
  GetuserList,
  GetuserDetail,
  GetCountryStateApi,
} from "../../Networking/APIs/UserGetDetails";
import { useNavigate } from "react-router-dom";
import NoData from "../../../Images/NoData.png";
import Loader from "../../Component/Loader";
import { useDashboard } from "../../Context/DashboardContext";
import { ApprovedSubmitApi } from "../../Networking/APIs/ApprovedApi";
import { getPunchTime } from "../../Networking/APIs/PunchApi";
import { Modal, Button } from "react-bootstrap";
import { motion } from "framer-motion";
import { BsClock, BsGeoAlt, BsStars } from "react-icons/bs";
export const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { state, actions } = useDashboard();

  const {
    page,
    hasMore,
    localList,
    loading,
    selectedCountry,
    selectedState,
    searchQuery,
    scrollPosition,
  } = state;

  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [showPunchModal, setShowPunchModal] = useState(false);
  const [total, setTotal] = useState("");
  const [role, setRole] = useState("");

  const isFetchingRef = useRef(false);
  const lastFetchedPageRef = useRef(0);

  const fetchUsers = useCallback(
    async (pageNum = 1, reset = false) => {
      if (isFetchingRef.current) return;
      if (!reset && lastFetchedPageRef.current >= pageNum) return;
      if (!hasMore && !reset) return;

      isFetchingRef.current = true;
      lastFetchedPageRef.current = pageNum;

      const params = { page: pageNum, status: "None" };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedCountry) params.country = selectedCountry;
      if (selectedState) params.state = selectedState;
      if (state.selectedCity) params.city = state.selectedCity;

      // DEBUG: log the computed params so we can verify the city value is present
      // Remove these logs after verification.
      // eslint-disable-next-line no-console
      console.log("fetchUsers params:", params);

      actions.setLoading(true);

      try {
        const response = await dispatch(GetuserList(params)).unwrap();
        setTotal(response.total);
        const res = response.data;

        if (res?.length > 0) {
          if (reset) actions.setLocalList(res);
          else actions.appendLocalList(res);
          actions.setHasMore(true);
        } else {
          if (reset) actions.setLocalList([]);
          actions.setHasMore(false);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
      } finally {
        isFetchingRef.current = false;
        actions.setLoading(false);
      }
    },
    [dispatch, searchQuery, selectedCountry, selectedState, state.selectedCity, actions, hasMore]
  );

  useEffect(() => {
    if (lastFetchedPageRef.current === 0) {
      fetchUsers(1, true);
    }
  }, [fetchUsers]);

  useEffect(() => {
    if (page > 1 && !isFetchingRef.current && hasMore) {
      fetchUsers(page);
    }
  }, [page]);


  const isFirstFilterEffect = useRef(true);

  useEffect(() => {
    if (isFirstFilterEffect.current) {
      isFirstFilterEffect.current = false;
      return;
    }

    const timer = setTimeout(() => {
      lastFetchedPageRef.current = 0;
      actions.resetPagination();
      fetchUsers(1, true);
    }, 500);
    return () => clearTimeout(timer);
    }, [searchQuery, selectedCountry, selectedState, state.selectedCity]);


  useEffect(() => {
  const userRole = localStorage.getItem("role");
  setRole(userRole);

  if (userRole?.toLowerCase() === "member") {
    dispatch(getPunchTime())
      .unwrap()
      .then((res) => {
        setTimeout(() => checkPunchReminder(res.logged_track), 200);
      })
      .catch(console.error);
  }

  dispatch(GetCountryStateApi())
    .unwrap()
    .then((res) => {
      setCountries(res.countries || []);
      setStates(res.states || []);
      setCities(res.cities || []);
    })
    .catch(console.error);
}, [dispatch]);


  useEffect(() => {
    if (!selectedState) {
      setCities([]);
      return;
    }
      const params = {
    country: selectedCountry,
    state: selectedState,
  };
    if (state.selectedCity) {
    params.city = state.selectedCity;
  }

    dispatch(
      GetCountryStateApi((params))
    )
      .unwrap()
      .then((res) => {
        setCities(res.cities || []);
      })
      .catch(console.error);
  }, [dispatch, selectedCountry, selectedState, state.selectedCity]);
  

  
  const handleScroll = useCallback(() => {
    if (loading || isFetchingRef.current || !hasMore) return;
    const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
    if (scrollTop + clientHeight + 100 >= scrollHeight) {
      actions.setPage(page + 1);
    }
  }, [page, hasMore, loading]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    if (scrollPosition > 0 && localList.length > 0) {
      setTimeout(() => {
        window.scrollTo({ top: scrollPosition, behavior: "smooth" });
        actions.setScrollPosition(0);
      }, 300);
    }
  }, [localList.length]);

  const handleView = async (id) => {
    try {
      actions.setScrollPosition(window.pageYOffset);

      await dispatch(
        ApprovedSubmitApi({
          status: "record touched",
          id,
          date: new Date().toISOString(),
        })
      );

      navigate(`/UserDetailView/${id}`);
    } catch (error) {
      console.error("Error in handleView:", error);
    }
  };

  const handleSearch = (e) => actions.setSearchQuery(e.target.value);
  const handleCountryChange = (e) => {
    const country = e.target.value;
    actions.setSelectedCountry(country);
    actions.setSelectedState("");
    actions.setSelectedCity("");
  };
  const handleStateChange = (e) => {
    const stateVal = e.target.value;
    actions.setSelectedState(stateVal);
    actions.setSelectedCity("");
  };
  const handleCityChange = (e) => {
    const city = e.target.value;
    // DEBUG: log selection
    // eslint-disable-next-line no-console
    console.log("city selected:", city);
    actions.setSelectedCity(city);
  };

  const checkPunchReminder = (loggedTrack = {}) => {
    const today = new Date().toISOString().split("T")[0];
    const doNotRemindKey = `doNotRemind_${today}`;

    const isDoNotRemindSet = localStorage.getItem(doNotRemindKey) === "true";

    const isMemberRole =
      (role || localStorage.getItem("role") || "").toLowerCase() === "member";

    if (!isMemberRole) {
      setShowPunchModal(false);
      return;
    }

    const punchData = loggedTrack || {};
    const todayPunch = punchData[today];

    if (!isDoNotRemindSet && (!todayPunch || !todayPunch.punch_in)) {
      setShowPunchModal(true);
    } else {
      setShowPunchModal(false);
    }
  };

  const handleGoToPunch = () => {
    setShowPunchModal(false);
    navigate("/Punch");
  };

  const handleDoNotRemind = () => {
    const today = new Date().toISOString().split("T")[0];
    localStorage.setItem(`doNotRemind_${today}`, "true");
    setShowPunchModal(false);
  };
  return (
    <>
      {showPunchModal && (
        <Modal
          show={showPunchModal}
          onHide={() => setShowPunchModal(false)}
          centered
          backdrop="static"
          keyboard={false}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <Modal.Header
              closeButton
              className="border-0 pb-0"
              style={{
                background: "linear-gradient(135deg, #D4A52E 0%, #b88d25 100%)",
                color: "white",
                borderTopLeftRadius: "12px",
                borderTopRightRadius: "12px",
              }}
            >
              <Modal.Title className="w-100 text-center">
                <div className="d-flex align-items-center justify-content-center gap-2">
                  <span style={{ fontWeight: 700, fontSize: "1.4rem" }}>
                    Punch Reminder
                  </span>
                </div>
              </Modal.Title>
            </Modal.Header>

            <Modal.Body
              className="pt-4 text-center"
              style={{
                backgroundColor: "#fffdf7",
                fontFamily: "'Poppins', sans-serif",
              }}
            >
              <div className="mb-3">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-circle"
                  style={{
                    width: "80px",
                    height: "80px",
                    background:
                      "linear-gradient(135deg, #D4A52E 0%, #f5cc62 100%)",
                    boxShadow: "0 10px 25px rgba(212, 165, 46, 0.3)",
                  }}
                >
                  <BsClock size={40} color="white" />
                </div>
              </div>

              <p className="text-muted fs-5 mb-4 px-4">
                You haven’t <strong>punch in</strong> yet today.
                <br />
                Ready to start your workday...
              </p>

              <div
                className="fw-bold mb-4"
                style={{ color: "#D4A52E", fontSize: "1.2rem" }}
              >
                {new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </Modal.Body>

            <Modal.Footer
              className="border-0 pt-0 justify-content-center gap-3"
              style={{
                backgroundColor: "#fffdf7",
                borderBottomLeftRadius: "16px",
                borderBottomRightRadius: "16px",
              }}
            >
              <Button
                variant="light"
                size="md"
                onClick={handleDoNotRemind}
                style={{
                  minWidth: "120px",
                  border: "2px solid #e0c57d",
                  fontWeight: 600,
                  borderRadius: "12px",
                  color: "#b88d25",
                  transition: "all 0.3s",
                }}
                onMouseOver={(e) =>
                  (e.target.style.border = "2px solid #D4A52E")
                }
                onMouseOut={(e) =>
                  (e.target.style.border = "2px solid #e0c57d")
                }
              >
                Do not Remind
              </Button>

              <motion.button
                size="lg"
                onClick={handleGoToPunch}
                className="btn"
                style={{
                  minWidth: "180px",
                  background:
                    "linear-gradient(135deg, #D4A52E 0%, #b88d25 100%)",
                  border: "none",
                  fontWeight: 700,
                  borderRadius: "12px",
                  color: "white",
                  boxShadow: "0 8px 20px rgba(212, 165, 46, 0.4)",
                  transition: "all 0.3s",
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Punch In Now
              </motion.button>
            </Modal.Footer>
          </motion.div>
        </Modal>
      )}
      <div
        className="p-2 p-sm-3 p-md-4 d-flex justify-content-center"
        style={{
          background: "linear-gradient(135deg, #fffbe6, #f7e0b5)",
          minHeight: "100vh",
        }}
      >
        <div
          className="card w-100 shadow"
          style={{ borderRadius: "12px", maxWidth: "1200px" }}
        >
          <div
            className="card-header d-flex align-items-center justify-content-between"
            style={{
              backgroundColor: "#d4a52e",
              borderTopLeftRadius: "12px",
              borderTopRightRadius: "12px",
              fontSize: "20px",
            }}
          >
            <div className="flex-grow-1 text-center fw-bold text-black">
            Newly Applied Guards
            </div>
            <div className="text-end" style={{ minWidth: "100px" }}>
              <strong>Total:</strong> {total}
            </div>
          </div>

          <div className="card-body">
            <div className="row mb-4">
              <div className="col-md-3">
                <label className="form-label">Search by name or email</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter name or email"
                  onChange={handleSearch}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">Country</label>
                <select
                  className="form-select"
                  onChange={handleCountryChange}
                  value={selectedCountry}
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
                  onChange={handleStateChange}
                  value={selectedState}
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
                  onChange={handleCityChange}
                  value={state.selectedCity}
                >
                  <option value="">All Cities</option>
                  {cities.map((city, i) => (
                    <option key={i}>{city}</option>
                  ))}
                </select>
              </div>
            </div>

            {loading && localList.length === 0 ? (
              <div className="d-flex justify-content-center mt-5">
                <Loader />
              </div>
            ) : localList.length > 0 ? (
              <>
                <div className="table-responsive">
                  <table className="table table-bordered table-striped">
                    <thead className="table-dark">
                      <tr>
                        <th>No.</th>
                        <th>Full Name</th>
                        <th>Phone</th>
                        <th>City</th>
                        <th>State</th>
                        <th>Country</th>
                        <th>Submit on</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {localList.map((user, i) => (
                        <tr key={i}>
                          <td>{i + 1}</td>
                          <td>{user.full_name}</td>
                          <td>{user.cell_phone}</td>
                          <td>{user.city}</td>
                          <td>{user.state}</td>
                          <td>{user.country}</td>
                          <td style={{ textAlign: "center" }}>
                            {user.guard_form_submit_on
                              ? new Date(
                                  user.guard_form_submit_on
                                ).toLocaleDateString("en-US", {
                                  year: "2-digit",
                                  month: "2-digit",
                                  day: "2-digit",
                                })
                              : "-"}
                          </td>

                          <td>
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => handleView(user.id)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {loading && (
                  <div className="text-center my-3">
                    <Loader />
                  </div>
                )}
                {!hasMore && (
                  <p className="text-center text-muted mt-3">No more data</p>
                )}
              </>
            ) : (
              <div
                className="d-flex flex-column align-items-center justify-content-center mt-5"
                style={{ minHeight: "300px" }}
              >
                <img src={NoData} alt="No data" style={{ width: "200px" }} />
                <h5 className="text-muted mt-3">No new guards have applied yet.</h5>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};


