"use client";
import { useState } from "react";
import axios from "axios";

export default function UserSearch() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    const value = e.target.value;
    if (value.length < 2) return setResults([]); // Search after 2 characters

    setLoading(true);
    try {
      const { data } = await axios.get(`/api/users?query=${value}`);
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <input 
        type="text" 
        onChange={handleSearch}
        placeholder="Search for users..." 
        className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
      />
      
      <div className="mt-2 bg-white shadow-xl rounded-lg overflow-hidden">
        {results.map((user) => (
          <div 
            key={user.id} 
            className="p-3 hover:bg-blue-50 flex items-center gap-3 cursor-pointer border-b"
            onClick={() => {/* logic to start conversation */}}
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