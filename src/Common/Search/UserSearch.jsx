"use client";
import { useState } from "react";
import axios from "axios";
import { logClientError } from "../../utils/errorHandling";

export default function UserSearch() {
  const [results, setResults] = useState([]);
  const handleSearch = async (e) => {
    const value = e.target.value;
    if (value.length < 2) return setResults([]); // Search after 2 characters

    try {
      const { data } = await axios.get(`/api/users?query=${value}`);
      setResults(data);
    } catch (err) {
      logClientError("USER_SEARCH_FAILED", err);
    }
  };

  return (
    <div className="w-full max-w-md">
      <input 
        type="text" 
        onChange={handleSearch}
        aria-label="Search for users"
        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
      />
      
      <div className="mt-2 bg-white shadow-xl rounded-lg overflow-hidden">
        {results.map((user) => (
          <div 
            key={user.id} 
            className="p-3 hover:bg-blue-50 flex items-center gap-3 border-b"
          >
            <img src={user.imageUrl} className="w-8 h-8 rounded-full" alt="" />
            <div>
              <p className="font-semibold text-sm">{user.username}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}