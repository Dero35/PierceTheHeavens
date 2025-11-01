import { useState, useEffect } from "react";
import { VaultEntry } from "../types";
import { sanitizeSearchQuery } from "../lib/security";

interface VaultProps {
  vaultEntries: VaultEntry[];
  onEntryView: (entry: VaultEntry) => void;
}
//pointless comment 
export default function Vault({ vaultEntries, onEntryView }: VaultProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [filteredEntries, setFilteredEntries] = useState<VaultEntry[]>(vaultEntries);

  // Get unique categories from entries
  const categories = ["all", ...Array.from(new Set(vaultEntries.map(entry => entry.category).filter(Boolean)))];

  useEffect(() => {
    let filtered = vaultEntries;

    // Filter by search term with sanitization
    if (searchTerm) {
      const sanitizedSearch = sanitizeSearchQuery(searchTerm);
      if (sanitizedSearch) {
        filtered = filtered.filter(entry =>
          entry.title.toLowerCase().includes(sanitizedSearch.toLowerCase()) ||
          entry.content.toLowerCase().includes(sanitizedSearch.toLowerCase()) ||
          entry.creator.toLowerCase().includes(sanitizedSearch.toLowerCase()) ||
          entry.tags?.some(tag => tag.toLowerCase().includes(sanitizedSearch.toLowerCase()))
        );
      }
    }

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(entry => entry.category === selectedCategory);
    }

    setFilteredEntries(filtered);
  }, [vaultEntries, searchTerm, selectedCategory]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const truncateContent = (content: string, maxLength: number = 200) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + "...";
  };

  if (vaultEntries.length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg p-8 text-center">
        <div className="text-gray-400 mb-4">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">Knowledge Vault</h3>
        <p className="text-gray-400 mb-4">
          Your vault is empty. Knowledge entries will appear here once they&apos;re added to the database.
        </p>
        <div className="text-sm text-gray-500">
          Add entries directly through your database to share workout tips, warm-up routines, and other useful fitness knowledge.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-2xl font-bold text-white mb-4">Knowledge Vault</h2>
        <p className="text-gray-400 mb-6">
          Discover workout tips, routines, and fitness knowledge to enhance your training.
        </p>

        {/* Search and Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Search entries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-md py-2 pl-10 pr-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <svg
                className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded-md py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === "all" ? "All Categories" : category}
              </option>
            ))}
          </select>
        </div>

        {/* Results count */}
        <div className="mt-4 text-sm text-gray-400">
          {filteredEntries.length} {filteredEntries.length === 1 ? "entry" : "entries"} found
        </div>
      </div>

      {/* Entries Grid */}
      {filteredEntries.length === 0 ? (
        <div className="bg-gray-800 rounded-lg p-8 text-center">
          <div className="text-gray-400 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0118 12a7.962 7.962 0 01-2.127 5.291M2.127 17.291A7.962 7.962 0 000 12a7.962 7.962 0 012.127-5.291m0 10.582A7.962 7.962 0 0012 20a7.962 7.962 0 009.873-2.209" />
            </svg>
          </div>
          <p className="text-gray-400">No entries match your search criteria.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700 transition-colors cursor-pointer border border-gray-700 hover:border-gray-600"
              onClick={() => onEntryView(entry)}
            >
              {/* Header */}
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">
                  {entry.title}
                </h3>
                <div className="flex items-center text-sm text-gray-400 mb-2">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  by {entry.creator}
                </div>
                {entry.category && (
                  <span className="inline-block bg-blue-600 text-blue-100 text-xs px-2 py-1 rounded">
                    {entry.category}
                  </span>
                )}
              </div>

              {/* Content Preview */}
              <p className="text-gray-300 text-sm mb-4 line-clamp-4">
                {truncateContent(entry.content)}
              </p>

              {/* Tags */}
              {entry.tags && entry.tags.length > 0 && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-1">
                    {entry.tags.slice(0, 3).map((tag, index) => (
                      <span
                        key={index}
                        className="inline-block bg-gray-600 text-gray-200 text-xs px-2 py-1 rounded"
                      >
                        #{tag}
                      </span>
                    ))}
                    {entry.tags.length > 3 && (
                      <span className="inline-block text-gray-400 text-xs px-2 py-1">
                        +{entry.tags.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="text-xs text-gray-500 flex items-center justify-between">
                <span>Created {formatDate(entry.createdAt)}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
