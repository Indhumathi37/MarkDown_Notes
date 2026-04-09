function SearchBar({ value, onChange }) {
  return (
    <div className="search-wrap">
      <input
        type="text"
        className="search-input"
        placeholder="Search title, content, tags..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default SearchBar;
