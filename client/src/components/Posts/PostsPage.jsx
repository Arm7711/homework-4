import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import Api from "../../api/Api";
import CreatePostModal from "../Modals/CreatePostModal";
import EditPostModal from "../Modals/EditPostModal";
import DeletePostModal from "../Modals/DeletePostModal";
import ReactPaginate from "react-paginate";
import AddSVG from "../../assets/icons/add-icon.svg?react";

function CustomSelect({ value, onChange, options, placeholder, isClearable }) {
  return (
    <select
      value={value || ""}
      onChange={(e) => {
        const val = e.target.value;
        if (isClearable && val === "") onChange(null);
        else onChange(val);
      }}
      className="select"
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [token, setToken] = useState(localStorage.getItem("token"));

  const search = searchParams.get("q") || "";
  const tag = searchParams.get("tag") || "";
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const order = searchParams.get("order") || "desc";
  const page = Number(searchParams.get("page") || 1);
  const limit = 6;

  const updateParams = (upd) => {
    const params = Object.fromEntries([...searchParams.entries()]);
    Object.entries(upd).forEach(([key, value]) => {
      if (!value) delete params[key];
      else params[key] = value;
    });
    setSearchParams(params);
  };

  const totalPages = Math.ceil(totalCount / limit);

  const loadPosts = async () => {
    try {
      const data = await Api.getAllPosts({
        q: search || undefined,
        tag: tag || undefined,
        sortBy,
        order,
        limit,
        offset: (page - 1) * limit,
      });
      setPosts(data.posts);
      setTotalCount(data.total || data.posts.length);
    } catch (e) {
      toast.error("Failed to load posts");
    }
  };

  const handleDelete = (id) => {
    if (!token) {
      toast.warn("You must be logged in to delete posts");
      return;
    }
    setSelectedPostId(id);
    setOpenDeleteModal(true);
  };

  const handleEdit = (post) => {
    if (!token) {
      toast.warn("You must be logged in to edit posts");
      return;
    }
    setSelectedPost(post);
    setOpenEditModal(true);
  };

  useEffect(() => {
    loadPosts();
  }, [search, tag, sortBy, order, page]);

  return (
    <div className="posts__container">
      <ToastContainer position="top-right" autoClose={3000} />
      {token && (
        <>
          <CreatePostModal isActive={openCreateModal} onClose={() => setOpenCreateModal(false)} />
          <EditPostModal
            isActive={openEditModal}
            post={selectedPost}
            onClose={() => setOpenEditModal(false)}
          />
          <DeletePostModal
            isActive={openDeleteModal}
            postId={selectedPostId}
            onClose={() => setOpenDeleteModal(false)}
          />
        </>
      )}

      {!token && (
        <NavLink to="auth/login" className="auth__login__register__thumb">
          <p className="content">Sign In / Sign Up</p>
        </NavLink>
      )}

      {token && (
        <div className="posts__add__container" onClick={() => setOpenCreateModal(true)}>
          <AddSVG className="add__icon" />
        </div>
      )}

      <div className="all__posts__content">
        <div className="posts__title">
          <h1 className="title">Posts</h1>
          <div className="posts__panel">
            <div className="filed">
              <input
                type="text"
                className="search__input"
                id="search__input"
                placeholder=" "
                value={search}
                onChange={(e) => updateParams({ q: e.target.value, page: 1 })}
              />
              <label className="label" htmlFor="search__input">Search</label>
            </div>
            <CustomSelect
              placeholder="Filter by tag"
              value={tag}
              onChange={(v) => updateParams({ tag: v || "", page: 1 })}
              isClearable
              options={[
                { value: "news", label: "News" },
                { value: "sport", label: "Sport" },
                { value: "it", label: "IT" },
              ]}
            />
            <CustomSelect
              value={sortBy}
              onChange={(v) => updateParams({ sortBy: v })}
              options={[
                { value: "createdAt", label: "By date" },
                { value: "title", label: "By title" },
              ]}
            />
            <CustomSelect
              value={order}
              onChange={(v) => updateParams({ order: v })}
              options={[
                { value: "desc", label: "New → Old" },
                { value: "asc", label: "Old → New" },
              ]}
            />
          </div>
        </div>

        <div className="posts__content__container">
          {posts.length > 0 ? (
            posts.map((item, i) => (
              <div
                className="post"
                key={item.id}
                style={{
                  animationDelay: `${0.123 * i}s`
                }}
              >
                <div className="post__user__info">
                  <p className="post__title">{item.title}</p>
                  <p className="post__username">{item.username || "Noname"}</p>
                </div>
                <div className="post__desc">{item.content}</div>
                <div className="post__data">{item.createdAt?.slice(0, 10)}</div>
                {token && (
                  <div className="post__tools">
                    <button className="delete" onClick={() => handleDelete(item.id)}>Delete</button>
                    <button className="edit" onClick={() => handleEdit(item)}>Edit</button>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="no__posts">No posts...</p>
          )}
        </div>

        {totalPages > 1 && (
          <div className="posts__pagination__section">
            <ReactPaginate
              className="pagination"
              previousLabel="<"
              nextLabel=">"
              pageCount={totalPages}
              forcePage={page - 1}
              pageClassName="page__number"
              nextClassName="next__button"
              previousClassName="prev__button"
              onPageChange={({ selected }) => updateParams({ page: selected + 1 })}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default PostsPage;
