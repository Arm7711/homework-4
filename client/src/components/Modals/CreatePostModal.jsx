import React, { useState, useEffect } from "react";
import Modal from "./Modal";
import Api from "../../api/Api";

export default function CreatePostModal({ isActive, onClose, onCreated }) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [tags, setTags] = useState("");
    const [canOpen, setCanOpen] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        Api.getProfile(token)
            .then(() => setCanOpen(true))
            .catch(() => setCanOpen(false));
    }, []);

    async function handleCreate() {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const post = await Api.createPost(
                { title, content, tags: tags.split(",").map((t) => t.trim()) },
                token
            );
            onClose();
        } catch (err) {
            console.error(err);
        }
    }

    if (!canOpen) return null;

    return (
        <Modal isActive={isActive} onClose={onClose}>
            <h2 className="title">Create Post</h2>

            <div className="field">
                <input
                    type="text"
                    className="title__input"
                    id="title__input"
                    placeholder=" "
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
                <label className="label" htmlFor="title__input">Title</label>
            </div>

            <textarea className="textarea" placeholder="Content" value={content} onChange={(e) => setContent(e.target.value)} />

            <div className="field">
                <input
                    type="text"
                    className="tag__input"
                    id="tag__input"
                    placeholder=" "
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                />
                <label className="label" htmlFor="tag__input">Tags (comma-separated)</label>
            </div>

            <button className="button" onClick={handleCreate}>Create</button>
            <button className="button" onClick={onClose}>Cancel</button>
        </Modal>
    );
}
