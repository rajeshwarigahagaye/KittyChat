"use client";
import UserSearch from '../../src/components/UserSearch';

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">
          Find People
        </h1>
        <UserSearch />
      </div>
    </div>
  );
}
