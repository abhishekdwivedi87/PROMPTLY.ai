import React, { useState } from "react";
import API from "../api";

const CreatePost = () => {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data } = await API.post("/posts/generate", { prompt });
    setImage(data.image);
  };

  return (
    <div className="p-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="text"
          placeholder="Enter a prompt..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="border p-2 rounded"
        />
        <button type="submit" className="bg-blue-600 text-white p-2 rounded">
          Generate Image
        </button>
      </form>
      {image && (
        <div className="mt-6">
          <img src={image} alt={prompt} className="rounded shadow-md" />
        </div>
      )}
    </div>
  );
};

export default CreatePost;
