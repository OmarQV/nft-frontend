import { useState } from 'react';
import { testConnection, uploadImageToPinata, uploadMetadataToPinata, createCompleteNFT } from '../services/pinata';

const PinataTest = () => {
    const [testResults, setTestResults] = useState({});
    const [loading, setLoading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);

    // Test 1: Probar conexión
    const handleTestConnection = async () => {
        setLoading(true);
        try {
        const result = await testConnection();
        setTestResults(prev => ({
            ...prev,
            connection: result ? '✅ Conexión exitosa' : '❌ Error de conexión'
        }));
        } catch (error) {
        setTestResults(prev => ({
            ...prev,
            connection: `❌ Error: ${error.message}`
        }));
        }
        setLoading(false);
    };

    // Test 2: Subir imagen de prueba
    const handleTestImageUpload = async () => {
        if (!selectedFile) {
        alert('Por favor selecciona una imagen primero');
        return;
        }

        setLoading(true);
        try {
        const result = await uploadImageToPinata(selectedFile, 'test-image');
        setTestResults(prev => ({
            ...prev,
            imageUpload: `✅ Imagen subida: ${result.ipfsHash}`,
            imageUrl: result.url
        }));
        } catch (error) {
        setTestResults(prev => ({
            ...prev,
            imageUpload: `❌ Error: ${error.message}`
        }));
        }
        setLoading(false);
    };

    // Test 3: Subir metadata de prueba
    const handleTestMetadataUpload = async () => {
        setLoading(true);
        try {
        const sampleMetadata = {
            name: "Test NFT",
            description: "Este es un NFT de prueba para verificar que Pinata funciona correctamente",
            image: testResults.imageUrl || "https://via.placeholder.com/300",
            external_url: "https://example.com",
            attributes: [
            { trait_type: "Test", value: "True" },
            { trait_type: "Environment", value: "Development" },
            { trait_type: "Level", value: 1 }
            ]
        };

        const result = await uploadMetadataToPinata(sampleMetadata, 'test-metadata');
        setTestResults(prev => ({
            ...prev,
            metadataUpload: `✅ Metadata subida: ${result.ipfsHash}`,
            metadataUrl: result.url
        }));
        } catch (error) {
        setTestResults(prev => ({
            ...prev,
            metadataUpload: `❌ Error: ${error.message}`
        }));
        }
        setLoading(false);
    };

    // Test 4: Proceso completo
    const handleCompleteNFTTest = async () => {
        if (!selectedFile) {
        alert('Por favor selecciona una imagen primero');
        return;
        }

        setLoading(true);
        try {
        const nftData = {
            name: "NFT Completo de Prueba",
            description: "Este NFT fue creado usando el proceso completo de creación",
            externalUrl: "https://mi-marketplace.com",
            attributes: [
            { trait_type: "Type", value: "Test" },
            { trait_type: "Rarity", value: "Common" },
            { trait_type: "Power", value: 100, display_type: "boost_number" },
            { trait_type: "Speed", value: 15, display_type: "boost_percentage" }
            ]
        };

        const result = await createCompleteNFT(nftData, selectedFile);
        setTestResults(prev => ({
            ...prev,
            completeNFT: `✅ NFT completo creado`,
            finalTokenURI: result.tokenURI,
            finalImageHash: result.image.ipfsHash,
            finalMetadataHash: result.metadata.ipfsHash
        }));
        } catch (error) {
        setTestResults(prev => ({
            ...prev,
            completeNFT: `❌ Error: ${error.message}`
        }));
        }
        setLoading(false);
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        setSelectedFile(file);
    };

    const clearResults = () => {
        setTestResults({});
        setSelectedFile(null);
    };

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">🧪 Panel de Pruebas de Pinata</h2>
        
        {/* Estado de carga */}
        {loading && (
            <div className="mb-4 p-4 bg-blue-100 border border-blue-400 rounded-lg">
            <div className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                <span className="text-blue-800">Procesando...</span>
            </div>
            </div>
        )}

        {/* Selección de archivo */}
        <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
            Seleccionar imagen para pruebas:
            </label>
            <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            {selectedFile && (
            <p className="mt-2 text-sm text-green-600">
                ✅ Archivo seleccionado: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)}MB)
            </p>
            )}
        </div>

        {/* Botones de prueba */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <button
            onClick={handleTestConnection}
            disabled={loading}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
            1️⃣ Probar Conexión
            </button>

            <button
            onClick={handleTestImageUpload}
            disabled={loading || !selectedFile}
            className="bg-green-500 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
            2️⃣ Subir Imagen
            </button>

            <button
            onClick={handleTestMetadataUpload}
            disabled={loading}
            className="bg-purple-500 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
            3️⃣ Subir Metadata
            </button>

            <button
            onClick={handleCompleteNFTTest}
            disabled={loading || !selectedFile}
            className="bg-orange-500 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
            4️⃣ NFT Completo
            </button>
        </div>

        {/* Botón limpiar */}
        <div className="mb-6">
            <button
            onClick={clearResults}
            className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
            🗑️ Limpiar Resultados
            </button>
        </div>

        {/* Resultados */}
        {Object.keys(testResults).length > 0 && (
            <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">📋 Resultados de las Pruebas:</h3>
            
            <div className="space-y-3">
                {testResults.connection && (
                <div className="p-3 bg-white rounded border-l-4 border-blue-400">
                    <strong>Conexión:</strong> {testResults.connection}
                </div>
                )}

                {testResults.imageUpload && (
                <div className="p-3 bg-white rounded border-l-4 border-green-400">
                    <strong>Subida de Imagen:</strong> {testResults.imageUpload}
                    {testResults.imageUrl && (
                    <div className="mt-2">
                        <a 
                        href={testResults.imageUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline text-sm"
                        >
                        🔗 Ver imagen en IPFS
                        </a>
                    </div>
                    )}
                </div>
                )}

                {testResults.metadataUpload && (
                <div className="p-3 bg-white rounded border-l-4 border-purple-400">
                    <strong>Subida de Metadata:</strong> {testResults.metadataUpload}
                    {testResults.metadataUrl && (
                    <div className="mt-2">
                        <a 
                        href={testResults.metadataUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline text-sm"
                        >
                        🔗 Ver metadata en IPFS
                        </a>
                    </div>
                    )}
                </div>
                )}

                {testResults.completeNFT && (
                <div className="p-3 bg-white rounded border-l-4 border-orange-400">
                    <strong>NFT Completo:</strong> {testResults.completeNFT}
                    {testResults.finalTokenURI && (
                    <div className="mt-2 space-y-1 text-sm">
                        <div>
                        <strong>Token URI:</strong> 
                        <a 
                            href={testResults.finalTokenURI} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 underline ml-1"
                        >
                            {testResults.finalMetadataHash}
                        </a>
                        </div>
                        <div>
                        <strong>Image Hash:</strong> <code className="bg-gray-100 px-1 rounded">{testResults.finalImageHash}</code>
                        </div>
                        <div>
                        <strong>Metadata Hash:</strong> <code className="bg-gray-100 px-1 rounded">{testResults.finalMetadataHash}</code>
                        </div>
                    </div>
                    )}
                </div>
                )}
            </div>
            </div>
        )}

        {/* Instrucciones */}
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold text-yellow-800 mb-2">📝 Instrucciones:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-yellow-700">
            <li>Primero ejecuta "Probar Conexión" para verificar tus credenciales</li>
            <li>Selecciona una imagen y usa "Subir Imagen" para probar la subida de archivos</li>
            <li>Usa "Subir Metadata" para probar la subida de JSON</li>
            <li>Finalmente, usa "NFT Completo" para probar todo el proceso junto</li>
            </ol>
            <p className="mt-2 text-xs text-yellow-600">
            💡 Los enlaces te llevarán directamente a IPFS para ver los archivos subidos
            </p>
        </div>
        </div>
    );
};

export default PinataTest;