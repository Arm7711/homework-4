import React, { useState, useEffect } from "react";
import Modal from "./Modal";
import Api from "../../api/Api";

export default function DeletePostModal({ isActive, postId, onClose, onDeleted }) {
    const [canOpen, setCanOpen] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            setCanOpen(true);
            return;
        }

        (async () => {
            try {
                const profile = await Api.getProfile(token);
                console.log(profile);
                setCanOpen(true);
            } catch (err) {
                console.error("Authorization error:", err.response?.status);
                setCanOpen(true);
            }
        })();
    }, []);

    async function handleDelete() {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            await Api.deletePost(postId, token);
            onClose();
        } catch (err) {
            console.error(err.response?.data || err.message);
        }
    }

    if (!canOpen) return null;

    return (
        <Modal isActive={isActive} onClose={onClose}>
            <h2 className="title">Delete Post</h2>
            <p>Are you sure you want to delete this post?</p>
            <button className="button" onClick={handleDelete}>Yes, delete</button>
            <button className="button" onClick={onClose}>Cancel</button>
        </Modal>
    );
}
