// App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./components/login/login";
import SignUpPage from "./components/Registration/Signup";
import HomePage from "./components/MainPage/HomePage";
import BookDescription from "./components/Bookdetails/Bookdetail/Bookdescp";
import Group from "./components/CreateGroup/Group/Group";
import Notification from "./components/Navbardetails/Notifications/Notification/Allnotification"

import "./index.css"
import YourGroups from "./components/CreateGroup/Group/YourGroup";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />

       <Route path="/home" element={<HomePage />} />
       <Route path="/book/:bookId" element={<BookDescription/>}/>
       <Route path="/groups" element={<Group/>} />
       <Route path="/notifications" element={<Notification/>}/>
       <Route path="/your-groups" element={<YourGroups/>} />
        
      </Routes>
    </Router>
  );
}

export default App;
