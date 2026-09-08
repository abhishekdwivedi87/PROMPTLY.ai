import React, { useEffect, useState } from "react";
import API from "../api";
import PostCard from "../src/components/PostCard";

const Home = () => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      const { data } = await API.get("/posts");
      setPosts(data);
    };
    fetchPosts();
  }, []);

  return (
    <div className="p-6 grid grid-cols-3 gap-4">
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );
};

export default Home;
