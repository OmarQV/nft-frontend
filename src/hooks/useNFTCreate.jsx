// src/hooks/useNFTCreation.js
import { useState } from 'react';
import { testConnection, uploadImageToPinata, uploadMetadataToPinata, createCompleteNFT } from '../services/pinata';

export default function useNFTCreation() {
  const [loading, setLoading] = useState(false);
  const [testResults, setTestResults] = useState({});
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  const handleTestConnection = async () => {
    setLoading(true);
    try {
      const result = await testConnection();
      setTestResults(prev => ({ ...prev, connection: result ? '✅ Conexión exitosa' : '❌ Error de conexión' }));
    } catch (error) {
      setTestResults(prev => ({ ...prev, connection: `❌ Error: ${error.message}` }));
    }
    setLoading(false);
  };

  const handleTestImageUpload = async () => {
    if (!selectedFile) return alert('Selecciona una imagen primero');
    setLoading(true);
    try {
      const result = await uploadImageToPinata(selectedFile, 'test-image');
      setTestResults(prev => ({ ...prev, imageUpload: `✅ Imagen subida: ${result.ipfsHash}`, imageUrl: result.url }));
    } catch (error) {
      setTestResults(prev => ({ ...prev, imageUpload: `❌ Error: ${error.message}` }));
    }
    setLoading(false);
  };

  const handleTestMetadataUpload = async () => {
    setLoading(true);
    try {
      const sampleMetadata = {
        name: "Test NFT",
        description: "NFT de prueba",
        image: testResults.imageUrl || "https://via.placeholder.com/300"
      };
      const result = await uploadMetadataToPinata(sampleMetadata, 'test-metadata');
      setTestResults(prev => ({ ...prev, metadataUpload: `✅ Metadata subida: ${result.ipfsHash}`, metadataUrl: result.url }));
    } catch (error) {
      setTestResults(prev => ({ ...prev, metadataUpload: `❌ Error: ${error.message}` }));
    }
    setLoading(false);
  };

  const handleCompleteNFTTest = async () => {
    if (!selectedFile) return alert('Selecciona una imagen primero');
    setLoading(true);
    try {
      const nftData = {
        name: "NFT Completo de Prueba",
        description: "Creado con Pinata",
        externalUrl: "https://mi-marketplace.com"
      };
      const result = await createCompleteNFT(nftData, selectedFile);
      setTestResults(prev => ({ ...prev, completeNFT: `✅ NFT completo creado`, finalTokenURI: result.tokenURI }));
    } catch (error) {
      setTestResults(prev => ({ ...prev, completeNFT: `❌ Error: ${error.message}` }));
    }
    setLoading(false);
  };

  return {
    loading,
    testResults,
    selectedFile,
    handleFileChange,
    handleTestConnection,
    handleTestImageUpload,
    handleTestMetadataUpload,
    handleCompleteNFTTest
  };
}
