//Each user gets their own token after login.
//Every request includes that token backend knows who sent it.
//So yes, this works only for that specific logged-in user.import axios from "axios";
import axios from "axios";

const client = axios.create({
  baseURL: "http://127.0.0.1:8000/",
    withCredentials: true, // ✅ include cookies in requests

  headers: {
    "Content-Type": "application/json",
  },
});

export default client;


