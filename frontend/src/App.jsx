// App.jsx
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./components/login/login";
import SignUpPage from "./components/Registration/Signup";
import HomePage from "./components/MainPage/HomePage";
import BookDescription from "./components/Bookdetails/Bookdetail/Bookdescp";



import "./index.css"
import Group from "./components/CreateGroup/Group/Group";

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />

       <Route path="/home" element={<HomePage />} />
       <Route path="/book/:bookId" element={<BookDescription/>}/>
       <Route path="/group" element={<Group/>} />
        
      </Routes>
    </Router>
  );
}

export default App;
