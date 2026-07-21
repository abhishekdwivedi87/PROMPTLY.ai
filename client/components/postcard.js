import React from "react";

const PostCard = ({ post }) => {
  return (
    <div className="border rounded p-4 shadow-md">
      <p className="font-semibold">{post.prompt}</p>
      <img src={post.image} alt={post.prompt} className="mt-2 rounded" />
    </div>
  );
};

export default PostCard;
