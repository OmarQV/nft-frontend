import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

if (typeof window !== 'undefined') {
  window.ethereum = window.ethereum || {};
}

export const useWallet = () => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('');
  const [chainId, setChainId] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const isWalletInstalled = () => {
    return typeof window !== 'undefined' && window.ethereum;
  };

  const connectWallet = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!isWalletInstalled()) {
        throw new Error('Please install MetaMask or another Web3 wallet');
      }

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found');
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const account = await signer.getAddress();
      const balance = await provider.getBalance(account);
      const network = await provider.getNetwork();

      setProvider(provider);
      setSigner(signer);
      setAccount(account);
      setBalance(ethers.formatEther(balance));
      setChainId(Number(network.chainId));
      setIsConnected(true);

      setupEventListeners(provider);

    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const setupEventListeners = (provider) => {
    if (!window.ethereum) return;

    window.ethereum.on('accountsChanged', async (accounts) => {
      if (accounts.length > 0) {
        const signer = await provider.getSigner();
        const account = await signer.getAddress();
        const balance = await provider.getBalance(account);
        
        setSigner(signer);
        setAccount(account);
        setBalance(ethers.formatEther(balance));
      } else {
        disconnectWallet();
      }
    });

    window.ethereum.on('chainChanged', async () => {
      const network = await provider.getNetwork();
      setChainId(Number(network.chainId));
      window.location.reload();
    });
  };

  const disconnectWallet = () => {
    if (window.ethereum) {
      window.ethereum.removeListener('accountsChanged', () => {});
      window.ethereum.removeListener('chainChanged', () => {});
    }

    setProvider(null);
    setSigner(null);
    setIsConnected(false);
    setAccount('');
    setBalance('');
    setChainId(null);
  };

  useEffect(() => {
    const checkConnectedWallet = async () => {
      if (isWalletInstalled() && window.ethereum.isMetaMask) {
        try {
          const accounts = await window.ethereum.request({
            method: 'eth_accounts'
          });

          if (accounts.length > 0) {
            await connectWallet();
          }
        } catch (err) {
          console.error('Error checking connected wallet:', err);
        }
      }
    };

    checkConnectedWallet();
  }, []);

  return {
    provider,
    signer,
    isConnected,
    account,
    balance,
    chainId,
    error,
    loading,
    connectWallet,
    disconnectWallet,
    isWalletInstalled
  };
};