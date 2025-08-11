import { useState, useMemo } from 'react';
import SearchBar from '../components/SearchBar';
import NFTList from '../components/NFTList';
import mockNFTs from '../data/mockNFTs';

const MarketplacePage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedNFT, setSelectedNFT] = useState(null);

    const filteredNFTs = useMemo(() => {
        if (!searchTerm.trim()) return mockNFTs;
        
        const searchLower = searchTerm.toLowerCase();
        return mockNFTs.filter(nft => {
        return (
            nft.name.toLowerCase().includes(searchLower) ||
            nft.description.toLowerCase().includes(searchLower) ||
            (nft.collection && nft.collection.toLowerCase().includes(searchLower)) ||
            (nft.attributes && nft.attributes.some(attr => 
            attr.trait_type.toLowerCase().includes(searchLower) ||
            attr.value.toLowerCase().includes(searchLower)
            ))
        );
        });
    }, [searchTerm]);

    const averagePrice = useMemo(() => {
        if (filteredNFTs.length === 0) return '0.00';
        const sum = filteredNFTs.reduce((acc, nft) => acc + parseFloat(nft.price), 0);
        return (sum / filteredNFTs.length).toFixed(2);
    }, [filteredNFTs]);

    const handleBuyNFT = (nft) => {
        console.log('Comprando NFT:', nft);
        alert(`¡Compra exitosa! ${nft.name} por ${nft.price} ${nft.currency}`);
    };

    const handleViewNFTDetails = (nft) => {
        setSelectedNFT(nft);
    };

    const NFTDetailsModal = () => {
        if (!selectedNFT) return null;

        return (
        <div className="modal modal-open">
            <div className="modal-box max-w-2xl">
            {/* ... (mantener el mismo contenido del modal) ... */}
            </div>
        </div>
        );
    };

    return (
        <>
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Mi Marketplace de NFTs</h1>
            <p className="text-lg text-base-content/80">
            Descubre, compra y colecciona NFTs únicos
            </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            {/* Tarjeta NFTs Disponibles - Estilo Neón */}
            <div className="bg-gradient-to-br from-purple-900 via-indigo-800 to-blue-900 rounded-2xl p-5 shadow-lg border-t border-opacity-20 border-white relative overflow-hidden">
                <div className="absolute -right-10 -top-10 w-32 h-32 bg-pink-500 rounded-full opacity-20 blur-xl"></div>
                <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                    <div className="p-2 bg-white bg-opacity-10 rounded-lg">
                    <svg className="w-6 h-6 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path>
                    </svg>
                    </div>
                    <h3 className="text-sm font-semibold text-blue-200">NFTs DISPONIBLES</h3>
                </div>
                <p className="text-4xl font-bold text-white mb-1">{mockNFTs.length}</p>
                <p className="text-xs text-blue-300">Colección completa</p>
                </div>
            </div>

            {/* Tarjeta Resultados - Estilo Degradado Fuego */}
            <div className="bg-gradient-to-br from-orange-900 via-red-800 to-pink-700 rounded-2xl p-5 shadow-lg border-t border-opacity-20 border-white relative overflow-hidden">
                <div className="absolute -left-5 -bottom-5 w-28 h-28 bg-yellow-400 rounded-full opacity-20 blur-xl"></div>
                <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                    <div className="p-2 bg-white bg-opacity-10 rounded-lg">
                    <svg className="w-6 h-6 text-yellow-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                    </div>
                    <h3 className="text-sm font-semibold text-yellow-200">RESULTADOS</h3>
                </div>
                <p className="text-4xl font-bold text-white mb-1">{filteredNFTs.length}</p>
                <p className="text-xs text-yellow-300">Coincidencias encontradas</p>
                </div>
            </div>

            {/* Tarjeta Precio Promedio - Estilo Cibernético */}
            <div className="bg-gradient-to-br from-green-900 via-teal-800 to-cyan-700 rounded-2xl p-5 shadow-lg border-t border-opacity-20 border-white relative overflow-hidden">
                <div className="absolute -right-5 -bottom-5 w-24 h-24 bg-cyan-400 rounded-full opacity-20 blur-xl"></div>
                <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                    <div className="p-2 bg-white bg-opacity-10 rounded-lg">
                    <svg className="w-6 h-6 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    </div>
                    <h3 className="text-sm font-semibold text-cyan-200">PRECIO PROMEDIO</h3>
                </div>
                <p className="text-4xl font-bold text-white mb-1">{averagePrice} <span className="text-xl">ETH</span></p>
                <p className="text-xs text-cyan-300">Valor de mercado</p>
                </div>
            </div>
        </div>

        <SearchBar 
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
        />

        <NFTList
            nfts={filteredNFTs}
            onBuyNFT={handleBuyNFT}
            onViewNFTDetails={handleViewNFTDetails}
        />

        <NFTDetailsModal />
        </>
    );
};

export default MarketplacePage;