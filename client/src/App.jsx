import { Routes, Route } from "react-router-dom";

import PostsPage from "./components/Posts/PostsPage";
import Login from "./components/AuthForm/Login";
import Register from "./components/AuthForm/Register";

import './assets/styles/main.scss';

export default function App() {
  return (
    <Routes>
      <Route path='/' element={<PostsPage />} />
      <Route path='/auth/login' element={<Login />} />
      <Route path='/auth/register' element={<Register />} />
    </Routes>
  );
}
