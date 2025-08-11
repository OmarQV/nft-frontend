// Versión corregida de NFTList.jsx
import NFTCard from './NFTCard';

const NFTList = ({ nfts = [], onBuyNFT, onViewNFTDetails }) => {
  if (!nfts || nfts.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-semibold mb-2">No se encontraron NFTs</h3>
        <p className="text-base-content/70">Intenta con otros términos de búsqueda</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {nfts.map(nft => (
        <NFTCard
          key={nft.id}
          nft={nft}
          onBuy={onBuyNFT}
          onViewDetails={onViewNFTDetails}
        />
      ))}
    </div>
  );
};

export default NFTList;