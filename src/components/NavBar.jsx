import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet'; // Importamos el hook

const Navbar = () => {
    // Usamos el hook useWallet
    const {
        isConnected,
        account,
        balance,
        connectWallet,
        disconnectWallet: disconnectWalletHook,
        error,
        loading
    } = useWallet();

    const [localError, setLocalError] = useState('');
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleConnectWallet = async () => {
        try {
            setLocalError('');
            await connectWallet();
        } catch (err) {
            setLocalError('Error al conectar la wallet');
            console.error(err);
        }
    };

    const handleDisconnectWallet = () => {
        disconnectWalletHook();
        setIsMenuOpen(false);
    };

    const formatAddress = (address) => {
        if (!address) return '';
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    };

    const formatBalance = (balance) => {
        if (!balance) return '0.00';
        return parseFloat(balance).toFixed(4);
    };

    return (
        <div className="navbar gradient-bg shadow-lg">
        <div className="flex justify-between items-center w-full px-4">
            {/* Logo/Brand */}
            <div className="flex items-center">
            <div className="dropdown lg:hidden mr-4">
                <div tabIndex={0} role="button" className="btn btn-ghost text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16"></path>
                </svg>
                </div>
                <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow-xl bg-gray-800/95 backdrop-blur-md border border-gray-600/20 rounded-box w-52">
                <li>
                    <NavLink to="/marketplace" className="text-gray-200 hover:text-blue-300 transition-colors">
                    Marketplace
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/my-nfts" className="text-gray-200 hover:text-blue-300 transition-colors">
                    Mis NFTs
                    </NavLink>
                </li>
                <li>
                    <NavLink to="/create-nft" className="text-gray-200 hover:text-blue-300 transition-colors">
                    Crear NFT
                    </NavLink>
                </li>
                </ul>
            </div>
            <NavLink to="/" className="text-xl text-white font-bold hover:text-gray-300 transition-all duration-300">
                🎨 NFT Marketplace
            </NavLink>
            </div>
            
            {/* Navigation Links - Desktop */}
            <div className="hidden lg:flex items-center space-x-6">
            <NavLink 
                to="/marketplace" 
                className={({ isActive }) => 
                `text-white hover:text-blue-200 px-3 py-2 transition-all duration-300 font-medium ${
                    isActive ? 'text-blue-300' : ''
                }`
                }
            >
                🛒 Marketplace
            </NavLink>

            <NavLink 
                to="/my-nfts" 
                className={({ isActive }) => 
                `text-white hover:text-blue-200 px-3 py-2 transition-all duration-300 font-medium ${
                    isActive ? 'text-blue-300' : ''
                }`
                }
            >
                🖼️ Mis NFTs
            </NavLink>
            
            <NavLink 
                to="/create-nft"
                className={({ isActive }) => 
                `text-white hover:text-blue-200 px-3 py-2 transition-all duration-300 font-medium ${
                    isActive ? 'text-blue-300' : ''
                }`
                }
            >
                ✨ Crear NFT
            </NavLink>
            </div>
            
            {/* Wallet Connection - Parte actualizada */}
                <div className="flex items-center relative">
                    {!isConnected ? (
                        <button 
                            onClick={handleConnectWallet}
                            disabled={loading}
                            className="bg-gray-800 text-white hover:bg-gray-700 hover:text-blue-200 px-4 py-2 rounded-md transition-all duration-300 font-semibold border border-gray-600 flex items-center"
                        >
                            {loading ? (
                                <>
                                    <span className="loading loading-spinner loading-xs mr-2"></span>
                                    Conectando...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                                    </svg>
                                    Conectar Wallet
                                </>
                            )}
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            {/* Botón principal con dirección */}
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="bg-gray-800 text-white hover:bg-gray-700 hover:text-blue-200 px-4 py-2 rounded-md transition-all duration-300 font-semibold border border-gray-600 flex items-center"
                            >
                                <div className="w-2 h-2 bg-green-400 rounded-full mr-2 pulse-custom"></div>
                                {formatAddress(account)}
                                <svg 
                                    className={`w-4 h-4 ml-1 transition-transform ${isMenuOpen ? 'transform rotate-180' : ''}`}
                                    fill="none" 
                                    stroke="currentColor" 
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                                </svg>
                            </button>

                            {/* Menú desplegable */}
                            {isMenuOpen && (
                                <div className="absolute right-0 top-12 z-50 w-56 p-2 bg-gray-800/95 backdrop-blur-md border border-gray-600/20 rounded-lg shadow-xl">
                                    {/* Saldo */}
                                    <div className="px-4 py-3 text-sm border-b border-gray-700">
                                        <p className="text-gray-400">Balance</p>
                                        <p className="font-medium text-white">{formatBalance(balance)} ETH</p>
                                    </div>

                                    {/* Opciones del menú */}
                                    <ul className="py-1">
                                        <li>
                                            <button className="w-full text-left px-4 py-2 text-gray-200 hover:bg-gray-700/50 hover:text-blue-300 transition-colors flex items-center">
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                                                </svg>
                                                Mi Perfil
                                            </button>
                                        </li>
                                        <li>
                                            <button className="w-full text-left px-4 py-2 text-gray-200 hover:bg-gray-700/50 hover:text-blue-300 transition-colors flex items-center">
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                                </svg>
                                                Configuración
                                            </button>
                                        </li>
                                        <div className="divider my-1 border-gray-700"></div>
                                        <li>
                                            <button 
                                                onClick={handleDisconnectWallet}
                                                className="w-full text-left px-4 py-2 text-red-400 hover:bg-gray-700/50 hover:text-red-300 transition-colors flex items-center"
                                            >
                                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                                                </svg>
                                                Desconectar
                                            </button>
                                        </li>
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Cerrar menú al hacer clic fuera */}
            {isMenuOpen && (
                <div 
                    className="fixed inset-0 z-40 bg-transparent" 
                    onClick={() => setIsMenuOpen(false)}
                />
            )}
        </div>
    );
};

export default Navbar;