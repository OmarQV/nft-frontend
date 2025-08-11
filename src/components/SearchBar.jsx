import { Search } from 'lucide-react';

// 📁 components/SearchBar.jsx
const SearchBar = ({ searchTerm, setSearchTerm, placeholder = "Buscar NFTs por nombre, colección o atributos..." }) => {
    return (
        <div className="w-full max-w-2xl mx-auto mb-8">
        <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-base-content/60 w-5 h-5" />
            <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={placeholder}
            className="input input-bordered w-full pl-12 pr-4 py-3 bg-base-100 border-2 border-base-300 focus:border-primary focus:outline-none transition-all duration-200 text-base"
            />
        </div>
        {searchTerm && (
            <div className="mt-2 text-sm text-base-content/70">
            Buscando: "{searchTerm}"
            </div>
        )}
        </div>
    );
};

export default SearchBar