import { useState } from 'react';
import { Heart, ExternalLink, Eye, ShoppingCart } from 'lucide-react';

const NFTCard = ({ nft, onBuy, onViewDetails }) => {
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isLiked, setIsLiked] = useState(false);

    const handleBuyClick = (e) => {
        e.stopPropagation();
        if (onBuy) onBuy(nft);
    };

    const handleViewDetails = () => {
        if (onViewDetails) onViewDetails(nft);
    };

    const handleExternalLink = (e) => {
        e.stopPropagation();
        if (nft.external_url) {
        window.open(nft.external_url, '_blank');
        }
    };

    const truncateText = (text, maxLength = 80) => {
        return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
    };

    return (
        <div 
        className="card bg-gradient-to-br from-gray-900 to-gray-800 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer group border border-gray-700 hover:border-purple-500/50 rounded-2xl overflow-hidden hover:-translate-y-1"
        onClick={handleViewDetails}
        >
        <figure className="relative overflow-hidden bg-gray-800">
            <div className="aspect-square relative w-full">
            {!imageLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                <span className="loading loading-spinner loading-lg text-purple-500"></span>
                </div>
            )}
            <img
                src={nft.image}
                alt={nft.name}
                className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-110 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => setImageLoaded(true)}
                onError={(e) => {
                e.target.src = "https://via.placeholder.com/400x400/7e22ce/ffffff?text=NFT";
                setImageLoaded(true);
                }}
            />
            
            {/* Badge de colección con efecto neón */}
            <div className="absolute top-3 left-3">
                <div className="badge bg-purple-600/90 border-purple-400 text-purple-100 badge-sm shadow-lg shadow-purple-500/20">
                {nft.collection}
                </div>
            </div>

            {/* Botón de favorito con efecto */}
            <button
                onClick={(e) => {
                e.stopPropagation();
                setIsLiked(!isLiked);
                }}
                className="absolute top-3 right-3 btn btn-circle btn-sm bg-gray-800/80 border border-gray-600 hover:bg-gray-700/90 backdrop-blur-sm transition-all"
            >
                <Heart 
                className={`w-4 h-4 transition-all ${isLiked ? 'fill-pink-500 text-pink-500 animate-pulse' : 'text-gray-300 hover:text-pink-400'}`} 
                />
            </button>

            {/* Overlay con acciones */}
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <div className="flex gap-2 w-full">
                {nft.external_url && (
                    <button
                    onClick={handleExternalLink}
                    className="btn btn-sm bg-gray-800/80 border border-gray-600 hover:bg-gray-700/90 text-gray-200 hover:text-white backdrop-blur-sm transition-all"
                    title="Ver enlace externo"
                    >
                    <ExternalLink className="w-4 h-4" />
                    </button>
                )}
                <button
                    onClick={handleViewDetails}
                    className="btn btn-sm bg-gray-800/80 border border-gray-600 hover:bg-gray-700/90 text-gray-200 hover:text-white backdrop-blur-sm transition-all flex-1"
                    title="Ver detalles"
                >
                    <Eye className="w-4 h-4 mr-1" />
                    Detalles
                </button>
                </div>
            </div>
            </div>
        </figure>

        {/* Cuerpo de la tarjeta */}
        <div className="card-body p-5 bg-gradient-to-br from-gray-900 to-gray-800">
            <div className="flex justify-between items-start mb-3">
            <h2 className="card-title text-lg font-bold text-white line-clamp-1">
                {nft.name}
            </h2>
            <div className="badge badge-outline border-gray-600 text-gray-300 badge-sm">
                #{nft.tokenId}
            </div>
            </div>

            <p className="text-sm text-gray-400 mb-4 line-clamp-2">
            {truncateText(nft.description)}
            </p>

            {nft.attributes?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
                {nft.attributes.slice(0, 2).map((attr, index) => (
                <div key={index} className="badge bg-gray-700/50 border border-gray-600 text-purple-300 badge-sm">
                    {attr.trait_type}: <span className="text-white ml-1">{attr.value}</span>
                </div>
                ))}
                {nft.attributes.length > 2 && (
                <div className="badge bg-gray-800 border border-gray-600 text-gray-400 badge-sm">
                    +{nft.attributes.length - 2} más
                </div>
                )}
            </div>
            )}

            <div className="text-xs text-gray-500 mb-4">
            <span className="block text-gray-400 mb-1">Propietario</span>
            <span className="font-mono text-gray-300 bg-gray-800/50 px-2 py-1 rounded">
                {nft.owner}
            </span>
            </div>

            {/* Sección de precio y compra CENTRADA */}
            <div className="mt-auto">
            <div className="flex flex-col items-center text-center mb-4">
                <span className="text-xs text-gray-400 mb-1 tracking-wider">PRECIO ACTUAL</span>
                <div className="flex items-baseline">
                <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                    {nft.price}
                </span>
                <span className="text-sm text-purple-300 ml-1">{nft.currency}</span>
                </div>
            </div>
            
            <div className="flex justify-center">
                <button
                onClick={handleBuyClick}
                className="btn px-8 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 border-none text-white hover:from-purple-500 hover:to-pink-500 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all transform hover:scale-105 flex items-center gap-2"
                >
                <ShoppingCart className="w-5 h-5" />
                <span className="font-semibold tracking-wide">COMPRAR NFT</span>
                </button>
            </div>
            </div>
        </div>
    </div>
    );
};

export default NFTCard;