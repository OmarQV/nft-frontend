import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

export const useContract = (contractAddress, contractABI) => {
    const [contract, setContract] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Sepolia Testnet configuration
    const sepoliaConfig = {
        chainId: '11155111', // 11155111 in hexadecimal
        chainName: 'Sepolia',
        nativeCurrency: {
        name: 'Sepolia Ether',
        symbol: 'ETH',
        decimals: 18
        },
        rpcUrls: ['https://rpc.sepolia.org'],
        blockExplorerUrls: ['https://sepolia.etherscan.io/']
    };

    const initializeContract = async (signer) => {
        try {
        setLoading(true);
        setError(null);
        
        // Check if we're on the correct network
        await checkNetwork();

        const contractInstance = new ethers.Contract(
            contractAddress,
            contractABI,
            signer
        );
        
        setContract(contractInstance);
        return contractInstance;
        } catch (err) {
        setError(err.message);
        console.error("Error initializing contract:", err);
        throw err;
        } finally {
        setLoading(false);
        }
    };

    const checkNetwork = async () => {
        if (!window.ethereum) throw new Error("Wallet not connected");
        
        const provider = new ethers.BrowserProvider(window.ethereum);
        const network = await provider.getNetwork();
        
        if (network.chainId !== BigInt(sepoliaConfig.chainId)) {
        try {
            await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: sepoliaConfig.chainId }]
            });
        } catch (switchError) {
            // This error code indicates that the chain has not been added to MetaMask
            if (switchError.code === 4902) {
            try {
                await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [sepoliaConfig]
                });
            } catch (addError) {
                throw new Error("Failed to add Sepolia network to MetaMask");
            }
            } else {
            throw new Error("Failed to switch to Sepolia network");
            }
        }
        }
    };

    return {
        contract,
        loading,
        error,
        initializeContract,
        sepoliaConfig
    };
};