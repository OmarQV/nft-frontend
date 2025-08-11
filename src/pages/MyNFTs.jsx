import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import contractABI from '../contracts/MyNFT.json'; // Sin .abi al usarlo

const MyNFTs = () => {
    const [nfts, setNfts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentAccount, setCurrentAccount] = useState(null);
    const [notification, setNotification] = useState(null);

    // IPFS gateways para fallback
    const IPFS_GATEWAYS = [
        'https://gateway.pinata.cloud/ipfs/',
        'https://ipfs.io/ipfs/',
        'https://cloudflare-ipfs.com/ipfs/',
        'https://dweb.link/ipfs/',
    ];

    // Función para obtener metadata JSON con fallback a gateways IPFS
    const fetchMetadata = async (tokenURI) => {
        try {
            if (tokenURI.startsWith('http')) {
                const response = await fetch(tokenURI);
                if (!response.ok) throw new Error('HTTP error');
                return await response.json();
            }

            // tokenURI con formato ipfs://HASH
            const ipfsHash = tokenURI.replace('ipfs://', '');
            for (const gateway of IPFS_GATEWAYS) {
                try {
                    const response = await fetch(`${gateway}${ipfsHash}`);
                    if (response.ok) return await response.json();
                } catch {}
            }

            throw new Error('No se pudo cargar metadata desde gateways');
        } catch (error) {
            console.error('Error fetching metadata:', error);
            return {
                name: 'NFT no disponible',
                description: 'No se pudo cargar la metadata',
                image: 'https://via.placeholder.com/400x400/7e22ce/ffffff?text=NFT+Not+Found',
            };
        }
    };

    // Conectar a MetaMask
    const connectWallet = async () => {
        if (!window.ethereum) {
            setNotification({ type: 'error', message: 'MetaMask no detectado. Por favor instálalo.' });
            return;
        }

        try {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            setCurrentAccount(accounts[0]);
            loadNFTs(accounts[0]);
        } catch (error) {
            console.error('Error connecting wallet:', error);
            setNotification({ type: 'error', message: `Error al conectar wallet: ${error.message}` });
        }
    };

    // Cargar NFTs de la wallet
    const loadNFTs = async (account) => {
        if (!account || !window.ethereum) return;

        try {
            setLoading(true);
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();

            const nftContract = new ethers.Contract(
                import.meta.env.VITE_SEPOLIA_CONTRACT_ADDRESS,
                contractABI,  // ← Usa el ABI directamente (sin .abi)
                signer
            );

            // Obtener balance para saber cuántos NFTs tiene el usuario
            const balance = await nftContract.balanceOf(account);
            const tokenCount = parseInt(balance.toString());

            // Obtener todos los tokenIds del usuario
            const tokenIds = [];
            for (let i = 0; i < tokenCount; i++) {
                const tokenId = await nftContract.tokenOfOwnerByIndex(account, i);
                tokenIds.push(tokenId.toString());
            }

            // Obtener información detallada de cada NFT
            const nftDataPromises = tokenIds.map(async (tokenId) => {
                const info = await nftContract.getNFTInfo(tokenId);
                const [uri, priceWei, forSale, owner] = info;

                const metadata = await fetchMetadata(uri);

                // Procesar imagen IPFS si aplica
                let imageUrl = metadata.image || '';
                if (imageUrl.startsWith('ipfs://')) {
                    const ipfsHash = imageUrl.replace('ipfs://', '');
                    imageUrl = `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
                }

                // Convertir precio de wei a ETH (string)
                const priceEth = ethers.formatEther(priceWei);

                return {
                    tokenId,
                    uri,
                    price: priceEth,
                    forSale,
                    owner,
                    name: metadata.name || `NFT #${tokenId}`,
                    description: metadata.description || '',
                    image: imageUrl,
                    attributes: metadata.attributes || [],
                    external_url: metadata.external_url || '',
                };
            });

            const nftData = await Promise.all(nftDataPromises);
            setNfts(nftData);
            setLoading(false);
        } catch (error) {
            console.error("Error completo:", {
            error,
            message: error.message,
            stack: error.stack
            });
            setNotification({ 
            type: 'error', 
            message: `Error al cargar NFTs: ${error.message}` 
            });
        } finally {
            setLoading(false);
        }
    };

    // Listar NFT para venta
    const listForSale = async (tokenId, price) => {
        if (!currentAccount || !price) return;

        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();

            const nftContract = new ethers.Contract(
                import.meta.env.VITE_SEPOLIA_CONTRACT_ADDRESS,
                contractABI,
                signer
            );

            const priceWei = ethers.parseEther(price.toString());
            const tx = await nftContract.listForSale(tokenId, priceWei);
            await tx.wait();

            setNotification({
                type: 'success',
                message: `NFT #${tokenId} listado exitosamente por ${price} ETH!`,
            });

            // Refrescar lista
            loadNFTs(currentAccount);
        } catch (error) {
            console.error('Error listando NFT:', error);
            setNotification({ type: 'error', message: `Error al listar NFT: ${error.message}` });
        }
    };

    // Quitar NFT de venta
    const removeFromSale = async (tokenId) => {
        if (!currentAccount) return;

        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();

            const nftContract = new ethers.Contract(
                import.meta.env.VITE_SEPOLIA_CONTRACT_ADDRESS,
                contractABI,
                signer
            );

            const tx = await nftContract.removeFromSale(tokenId);
            await tx.wait();

            setNotification({
                type: 'success',
                message: `NFT #${tokenId} retirado del marketplace!`,
            });

            // Refrescar lista
            loadNFTs(currentAccount);
        } catch (error) {
            console.error('Error removiendo NFT:', error);
            setNotification({ type: 'error', message: `Error al remover NFT: ${error.message}` });
        }
    };

    useEffect(() => {
        // Verificar si ya hay una wallet conectada
        const checkWalletConnection = async () => {
            if (window.ethereum) {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                if (accounts.length > 0) {
                    setCurrentAccount(accounts[0]);
                    loadNFTs(accounts[0]);
                }
            }
        };

        checkWalletConnection();

        // Escuchar cambios de cuenta
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                if (accounts.length > 0) {
                    setCurrentAccount(accounts[0]);
                    loadNFTs(accounts[0]);
                } else {
                    setCurrentAccount(null);
                    setNfts([]);
                }
            });
        }

        return () => {
            if (window.ethereum) {
                window.ethereum.removeListener('accountsChanged', () => {});
            }
        };
    }, []);

    return (
        <div className="container mx-auto px-4 py-8 max-w-7xl">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-white">Mis NFTs</h2>
                {!currentAccount ? (
                    <button
                        onClick={connectWallet}
                        className="bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-500 hover:to-blue-400 text-white px-6 py-3 rounded-full shadow-lg transition-all hover:shadow-xl"
                    >
                        Conectar Wallet
                    </button>
                ) : (
                    <div className="flex items-center gap-4">
                        <span className="text-gray-300">
                            {`${currentAccount.substring(0, 6)}...${currentAccount.substring(38)}`}
                        </span>
                    </div>
                )}
            </div>

            {/* Notificación */}
            {notification && (
                <div
                    className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
                        notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'
                    } text-white animate-fade-in`}
                >
                    <div className="flex justify-between items-center">
                        <span>{notification.message}</span>
                        <button onClick={() => setNotification(null)} className="ml-4">
                            <X size={16} />
                        </button>
                    </div>
                </div>
            )}

            {/* Contenido */}
            {!currentAccount ? (
                <div className="text-center py-12 bg-gray-800/50 rounded-xl">
                    <p className="text-xl text-gray-400">Conecta tu wallet para ver tus NFTs</p>
                    <button
                        onClick={connectWallet}
                        className="mt-4 inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-lg transition-colors"
                    >
                        Conectar Wallet
                    </button>
                </div>
            ) : loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
                    <span className="ml-4 text-white">Cargando tus NFTs...</span>
                </div>
            ) : nfts.length === 0 ? (
                <div className="text-center py-12 bg-gray-800/50 rounded-xl">
                    <p className="text-xl text-gray-400">No tienes NFTs en tu wallet.</p>
                    <p className="text-gray-500 mt-2">¡Mintea algunos NFTs para empezar tu colección!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {nfts.map((nft) => (
                        <div key={nft.tokenId} className="bg-gray-900 rounded-lg p-4 shadow-lg hover:shadow-xl transition-shadow">
                            <img
                                src={nft.image}
                                alt={nft.name}
                                className="w-full h-48 object-cover rounded-md mb-4"
                            />
                            <h3 className="text-white font-semibold text-lg">{nft.name}</h3>
                            <p className="text-gray-400 text-sm mb-2">{nft.description}</p>
                            
                            {nft.forSale ? (
                                <>
                                    <p className="text-green-400 font-bold">En venta: {nft.price} ETH</p>
                                    <button
                                        onClick={() => removeFromSale(nft.tokenId)}
                                        className="mt-3 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-md"
                                    >
                                        Quitar de venta
                                    </button>
                                </>
                            ) : (
                                <div className="mt-3">
                                    <input
                                        type="number"
                                        placeholder="Precio en ETH"
                                        min="0.01"
                                        step="0.01"
                                        id={`price-${nft.tokenId}`}
                                        className="w-full mb-2 bg-gray-700 text-white px-3 py-2 rounded-md border border-gray-600"
                                    />
                                    <button
                                        onClick={() => {
                                            const priceInput = document.getElementById(`price-${nft.tokenId}`);
                                            if (priceInput && priceInput.value) {
                                                listForSale(nft.tokenId, priceInput.value);
                                            }
                                        }}
                                        className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-md"
                                    >
                                        Poner en venta
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyNFTs;