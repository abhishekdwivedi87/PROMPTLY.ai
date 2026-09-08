import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="bg-blue-600 p-4 text-white flex justify-between">
      <Link to="/" className="font-bold">AI Image Generator</Link>
      <div>
        <Link to="/" className="mr-4">Home</Link>
        <Link to="/create">Create</Link>
      </div>
    </nav>
  );
};

export default Navbar;
