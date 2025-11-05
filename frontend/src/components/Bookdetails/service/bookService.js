// components/Bookdetails/service/bookService.js
import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000/";

const getBooks = async () => {
  const response = await axios.get(`${BASE_URL}api/books/`);
  return response.data;
};

const getBookById = async (bookId) => {
  const response = await axios.get(`${BASE_URL}api/books/${bookId}/`);
  return response.data;
};

const bookService = { getBooks, getBookById };
export default bookService;
