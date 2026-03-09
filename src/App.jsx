import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import QuotationForm1 from "./QuotationForm1";
import BasicForm from "./BasicFrom";
import { Provider } from "react-redux";
import { Login } from "./Screens/Login/Login";
import store from "./Networking/Store/store";
import { Dashboard } from "./Screens/Dashboard/Dashboard";
import PrivateRoute from "./Route/ProtectedRoute";
import { UserDetailView } from "./Screens/UserDetail/UserDetailView";
import { ResetPassword } from "./Screens/Login/ResetPassword";
import { ApprovedListComponent } from "./Screens/Approve/Decline/ApprovedList";
import { NotApprovedListComponent } from "./Screens/Approve/Decline/NotApproved";
// import { ApprovedView } from "./Screens/Approve/Decline/ApprovedView";
import { NotApprovedView } from "./Screens/Approve/Decline/NotApprovedView";
import PublicRoute from "./Route/PublicRoute";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import { GuardPriceList } from "./Screens/GuardPrice/GuardProiceList";
import SignUp from "./Screens/SignUp/SignUp";
import MemberActivity from "./Screens/MemberActivity/MemberActivity";
import ViewActivity from "./Screens/ViewActivity/ViewActivity";
import TokenGenerator from "./Screens/TokenGenerator/TokenGenerator";
import { DashboardProvider } from "./Context/DashboardContext";
import { RecordTouch } from "./Screens/RecordTouch/RecordTouch";
import { RecordTouchView } from "./Screens/RecordTouch/RecordTouchView";
import { Punch } from "./Screens/Punch/Punch";
import { StaffTime } from "./Screens/Punch/StaffTimeList";
import { GuardShiftWork } from "./Screens/GuardSwiftWork/guardSwiftWork";
import { GuardSwiftWorkList } from "./Screens/GuardSwiftWork/guardSwiftView";
import { UpdateGuardShiftWork } from "./Screens/GuardSwiftWork/guardSwiftUpdate";
import AutoAssignment from "./Screens/AutoAssignment/AutoAssignment";
import {ApprovedView} from "./pages/ApprovedView";

const App = () => {
  return (
    <Provider store={store}>
      <DashboardProvider>
        <ToastContainer position="top-right" autoClose={3000} />
        <Router>
          <div className="App" style={{ width: "98.8vw" }}>
            <AppRoutes />
          </div>
        </Router>
      </DashboardProvider>
    </Provider>
  );
};

const AppRoutes = () => {
  const location = useLocation();

  return (
    <Routes>
      <Route path="/" element={<BasicForm/>} />
      <Route path="/subcontractor" element={<QuotationForm1 />} />

      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/Reset_password"
        element={
          <PrivateRoute>
            <ResetPassword />
          </PrivateRoute>
        }
      />
           <Route
        path="/auto-assignment"
        element={
          <PrivateRoute>
            <AutoAssignment />
          </PrivateRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />

      <Route
        path="/UserDetailView/:id"
        element={
          <PrivateRoute>
            <UserDetailView />
          </PrivateRoute>
        }
      />

      <Route
        path="/ApprovedList"
        element={
          <PrivateRoute>
            <ApprovedListComponent />
          </PrivateRoute>
        }
      />

      <Route
        path="/NotApprovelist"
        element={
          <PrivateRoute>
            <NotApprovedListComponent />
          </PrivateRoute>
        }
      />

      <Route
        path="/RecordTouch"
        element={
          <PrivateRoute>
            <RecordTouch />
          </PrivateRoute>
        }
      />

      <Route
        path="/RecordTouchView/:userId"
        element={
          <PrivateRoute>
            <RecordTouchView />
          </PrivateRoute>
        }
      />

      <Route
        path="/Punch"
        element={
          <PrivateRoute>
            <Punch />
          </PrivateRoute>
        }
      />

      <Route
        path="/ApprovedView/:id"
        element={
          <PrivateRoute>
            <ApprovedView />
          </PrivateRoute>
        }
      />

      <Route
        path="/NotApprovedView/:id"
        element={
          <PrivateRoute>
            <NotApprovedView />
          </PrivateRoute>
        }
      />

      <Route
        path="/GuardPriceList"
        element={
          <PrivateRoute>
            <GuardPriceList />
          </PrivateRoute>
        }
      />

      <Route
        path="/signup"
        element={
          <PrivateRoute>
            <SignUp />
          </PrivateRoute>
        }
      />

      <Route
        path="/member-activity"
        element={
          <PrivateRoute>
            <MemberActivity />
          </PrivateRoute>
        }
      />

      <Route
        path="/view-activity"
        element={
          <PrivateRoute>
            <ViewActivity />
          </PrivateRoute>
        }
      />

      <Route
        path="/Member-Time"
        element={
          <PrivateRoute>
            <StaffTime />
          </PrivateRoute>
        }
      />

      <Route
        path="/guard-shift-work"
        element={
          <PrivateRoute>
            <GuardShiftWork />
          </PrivateRoute>
        }
      />
      <Route
        path="/guard-swift-work-list"
        element={
          <PrivateRoute>
            <GuardSwiftWorkList />
          </PrivateRoute>
        }
      />

      <Route
        path="/update-guard-shift-work/:id"
        element={
          <PrivateRoute>
            <UpdateGuardShiftWork />
          </PrivateRoute>
        }
      />

      <Route
        path="/token-generator"
        element={
          <PrivateRoute>
            <TokenGenerator />
          </PrivateRoute>
        }
      />
    </Routes>
  );
};

export default App;
