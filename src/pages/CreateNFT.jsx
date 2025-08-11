import { useState, useRef } from 'react';
import { Upload, Plus, Trash2, Check, X } from 'lucide-react';
import { testConnection, uploadImageToPinata, uploadMetadataToPinata } from '../services/pinata';
import { ethers } from "ethers";  // Añade esta línea
import contractABI from '../contracts/MyNFT.json';  // Asegúrate de que la ruta sea correcta


const CreateNFT = () => {
    // Estados para la conexión
    const [connectionStatus, setConnectionStatus] = useState(null);
    const [connectionLoading, setConnectionLoading] = useState(false);
    
    // Estados para la imagen
    const [imageName, setImageName] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [imageUploading, setImageUploading] = useState(false);
    const [imageResult, setImageResult] = useState(null);
    
    // Estados para los metadatos
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        external_url: '',
        image: ''
    });
    
    const [attributes, setAttributes] = useState([]);
    const [metadataUploading, setMetadataUploading] = useState(false);
    const [metadataResult, setMetadataResult] = useState(null);
    
    // Estados para la vista previa
    const [activeTab, setActiveTab] = useState('connection');
    const attributeNameRef = useRef(null);
    const attributeValueRef = useRef(null);
    const attributeTypeRef = useRef(null);

    // Estados para el minteo
    const [minting, setMinting] = useState(false);
    const [mintResult, setMintResult] = useState(null);

    // 1. Verificar conexión con Pinata
    const verifyConnection = async () => {
        setConnectionLoading(true);
        setConnectionStatus(null);
        try {
        const isConnected = await testConnection();
        if (isConnected) {
            setConnectionStatus({ type: 'success', message: '✅ Conexión con Pinata establecida correctamente' });
            setActiveTab('image');
        } else {
            setConnectionStatus({ type: 'error', message: '❌ No se pudo conectar con Pinata' });
        }
        } catch (error) {
        setConnectionStatus({ type: 'error', message: `❌ Error: ${error.message}` });
        } finally {
        setConnectionLoading(false);
        }
    };

    // 2. Manejar selección de imagen
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
        setImageFile(file);
        }
    };

    // 3. Subir imagen a Pinata
    const uploadImage = async () => {
        if (!imageFile) return;
        
        setImageUploading(true);
        try {
            const result = await uploadImageToPinata(
            imageFile, 
            imageName || formData.name || 'NFT-image' // Usa el nombre de imagen, luego el del NFT, luego un default
            );
            setImageResult(result);
            setFormData(prev => ({ ...prev, image: result.url }));
            setActiveTab('metadata');
        } catch (error) {
            console.error('Error uploading image:', error);
        } finally {
            setImageUploading(false);
        }
    };

    // 4. Manejar cambios en el formulario
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // 5. Añadir atributo
    const addAttribute = () => {
        const name = attributeNameRef.current.value;
        const value = attributeValueRef.current.value;
        const type = attributeTypeRef.current.value;

        if (name && value) {
        const newAttribute = { trait_type: name, value };
        if (type !== 'text') {
            newAttribute.display_type = type;
        }
        setAttributes([...attributes, newAttribute]);
        
        // Reset inputs
        attributeNameRef.current.value = '';
        attributeValueRef.current.value = '';
        attributeTypeRef.current.value = 'text';
        }
    };

    // 6. Eliminar atributo
    const removeAttribute = (index) => {
        setAttributes(attributes.filter((_, i) => i !== index));
    };

    // 7. Subir metadatos a Pinata
    const uploadMetadata = async () => {
        if (!formData.name || !formData.description || !formData.image) {
        alert('Por favor completa todos los campos requeridos');
        return;
        }
        
        setMetadataUploading(true);
        try {
        const metadata = {
            ...formData,
            attributes: attributes
        };
        
        const result = await uploadMetadataToPinata(metadata, formData.name);
        setMetadataResult(result);
        setActiveTab('preview');
        } catch (error) {
        console.error('Error uploading metadata:', error);
        } finally {
        setMetadataUploading(false);
        }
    };

    // Función para mintear el NFT
    const mintNFT = async () => {
    if (!metadataResult?.url) return;

    setMinting(true);
    setMintResult(null);

    try {
        // 1. Conectar al contrato
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contract = new ethers.Contract(
        import.meta.env.VITE_SEPOLIA_CONTRACT_ADDRESS,
        contractABI,
        signer
        );

        // 2. Llamar a safeMint con la URI de los metadatos
        const tx = await contract.safeMint(
        await signer.getAddress(), // Dirección del minter
        metadataResult.url         // URI de los metadatos en IPFS
        );

        // 3. Esperar confirmación
        const receipt = await tx.wait();
        setMintResult({
        success: true,
        txHash: receipt.hash,
        tokenId: receipt.logs[0]?.args?.tokenId?.toString() || "N/A"
        });

    } catch (error) {
        console.error("Error minting NFT:", error);
        setMintResult({
        success: false,
        error: error.message || "Error desconocido"
        });
    } finally {
        setMinting(false);
    }
    };

    return (
        <div className="max-w-3xl mx-auto p-6 bg-gray-900 text-gray-100 rounded-xl shadow-2xl">
        <h1 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">
            Crear NFT con Pinata
        </h1>
        
        {/* Pestañas de navegación */}
        <div className="flex justify-center mb-8">
            <div className="tabs tabs-boxed bg-gray-800">
            <button 
                className={`tab ${activeTab === 'connection' ? 'tab-active' : ''}`}
                onClick={() => setActiveTab('connection')}
            >
                Conexión
            </button> 
            <button 
                className={`tab ${activeTab === 'image' ? 'tab-active' : ''}`}
                onClick={() => activeTab !== 'connection' && setActiveTab('image')}
                disabled={activeTab === 'connection'}
            >
                Imagen
            </button> 
            <button 
                className={`tab ${activeTab === 'metadata' ? 'tab-active' : ''}`}
                onClick={() => activeTab !== 'connection' && activeTab !== 'image' && setActiveTab('metadata')}
                disabled={activeTab === 'connection' || activeTab === 'image'}
            >
                Metadatos
            </button>
            <button 
                className={`tab ${activeTab === 'preview' ? 'tab-active' : ''}`}
                onClick={() => activeTab === 'preview' && setActiveTab('preview')}
                disabled={activeTab !== 'preview'}
            >
                Vista Previa
            </button>
            </div>
        </div>

        {/* Sección 1: Verificar conexión */}
        {activeTab === 'connection' && (
            <div className="bg-gray-800 p-6 rounded-lg shadow-inner">
            <h2 className="text-2xl font-semibold mb-4 flex items-center">
                <span className="bg-blue-500 text-white p-2 rounded-full mr-3">
                <Check size={20} />
                </span>
                Verificar Conexión con Pinata
            </h2>
            
            <p className="mb-6 text-gray-300">
                Antes de comenzar, necesitamos verificar que tu conexión con Pinata esté funcionando correctamente.
            </p>
            
            <button
                onClick={verifyConnection}
                disabled={connectionLoading}
                className="btn btn-primary w-full"
            >
                {connectionLoading ? (
                <span className="loading loading-spinner"></span>
                ) : (
                'Verificar Conexión'
                )}
            </button>
            
            {connectionStatus && (
                <div className={`mt-4 p-4 rounded-lg ${
                connectionStatus.type === 'success' 
                    ? 'bg-green-900 text-green-100' 
                    : 'bg-red-900 text-red-100'
                }`}>
                {connectionStatus.message}
                </div>
            )}
            </div>
        )}

        {/* Sección 2: Subir imagen (parte modificada) */}
        {activeTab === 'image' && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-inner">
            <h2 className="text-2xl font-semibold mb-4 flex items-center">
            <span className="bg-purple-500 text-white p-2 rounded-full mr-3">
                <Upload size={20} />
            </span>
            Subir Imagen del NFT
            </h2>
            
            {/* Nuevo campo para el nombre de la imagen */}
            <div className="mb-4">
            <label className="block mb-2 text-sm font-medium">Nombre para la imagen</label>
            <input
                type="text"
                value={imageName}
                onChange={(e) => setImageName(e.target.value)}
                className="input input-bordered w-full"
                placeholder="Ej: mi-nft-arte-digital"
            />
            </div>
            
            <div className="mb-6">
            <label className="block mb-2 text-sm font-medium">Seleccionar imagen</label>
            <input
                type="file"
                onChange={handleImageChange}
                accept="image/*"
                className="file-input file-input-bordered w-full"
            />
            </div>
            
            {imagePreview && (
            <div className="mb-6">
                <h3 className="text-lg font-medium mb-2">Vista previa:</h3>
                <img 
                src={imagePreview} 
                alt="Preview" 
                className="max-h-64 rounded-lg border border-gray-700"
                />
            </div>
            )}
            
            <button
            onClick={uploadImage}
            disabled={!imageFile || imageUploading}
            className="btn btn-primary w-full"
            >
            {imageUploading ? (
                <span className="loading loading-spinner"></span>
            ) : (
                'Subir Imagen a Pinata'
            )}
            </button>
            
            {imageResult && (
            <div className="mt-6 p-4 bg-gray-700 rounded-lg">
                <h3 className="text-lg font-medium mb-2">✅ Imagen subida exitosamente</h3>
                <p className="text-sm text-gray-300 mb-2">URL de la imagen en IPFS:</p>
                <a 
                href={imageResult.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-400 hover:underline break-all"
                >
                {imageResult.url}
                </a>
                <p className="text-sm text-gray-300 mt-2">Hash IPFS: <code className="bg-gray-800 px-2 py-1 rounded">{imageResult.ipfsHash}</code></p>
            </div>
            )}
        </div>
        )}

        {/* Sección 3: Metadatos */}
        {activeTab === 'metadata' && (
            <div className="bg-gray-800 p-6 rounded-lg shadow-inner">
            <h2 className="text-2xl font-semibold mb-4 flex items-center">
                <span className="bg-yellow-500 text-white p-2 rounded-full mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"></path>
                    <path d="M7 7h.01"></path>
                </svg>
                </span>
                Configurar Metadatos del NFT
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                <div className="form-control mb-4">
                    <label className="label">
                    <span className="label-text">Nombre del NFT*</span>
                    </label>
                    <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="input input-bordered w-full"
                    required
                    placeholder="Mi NFT Genial"
                    />
                </div>
                
                <div className="form-control mb-4">
                    <label className="label">
                    <span className="label-text">Descripción*</span>
                    </label>
                    <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="textarea textarea-bordered w-full h-32"
                    required
                    placeholder="Describe tu NFT..."
                    ></textarea>
                </div>
                
                <div className="form-control">
                    <label className="label">
                    <span className="label-text">URL Externa (opcional)</span>
                    </label>
                    <input
                    type="url"
                    name="external_url"
                    value={formData.external_url}
                    onChange={handleChange}
                    className="input input-bordered w-full"
                    placeholder="https://mi-sitio.com/nft"
                    />
                </div>
                </div>
                
                <div>
                <div className="form-control mb-4">
                    <label className="label">
                    <span className="label-text">URL de la Imagen*</span>
                    </label>
                    <input
                    type="text"
                    name="image"
                    value={formData.image}
                    className="input input-bordered w-full"
                    readOnly
                    />
                </div>
                
                <div className="form-control">
                    <label className="label">
                    <span className="label-text">Atributos</span>
                    </label>
                    
                    <div className="flex gap-2 mb-2">
                    <input
                        type="text"
                        ref={attributeNameRef}
                        placeholder="Nombre"
                        className="input input-bordered flex-1"
                    />
                    <input
                        type="text"
                        ref={attributeValueRef}
                        placeholder="Valor"
                        className="input input-bordered flex-1"
                    />
                    <select 
                        ref={attributeTypeRef}
                        className="select select-bordered"
                        defaultValue="text"
                    >
                        <option value="text">Texto</option>
                        <option value="boost_number">Número</option>
                        <option value="boost_percentage">Porcentaje</option>
                        <option value="date">Fecha</option>
                    </select>
                    </div>
                    
                    <button 
                    type="button"
                    onClick={addAttribute}
                    className="btn btn-sm btn-primary mb-4"
                    >
                    <Plus size={16} className="mr-1" /> Añadir Atributo
                    </button>
                    
                    {attributes.length > 0 && (
                    <div className="border border-gray-700 rounded-lg p-2 max-h-48 overflow-y-auto">
                        {attributes.map((attr, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-700 rounded mb-1">
                            <div>
                            <span className="font-medium">{attr.trait_type}</span>: 
                            <span className="ml-1">{attr.value}</span>
                            {attr.display_type && (
                                <span className="text-xs ml-1 text-gray-400">({attr.display_type})</span>
                            )}
                            </div>
                            <button
                            type="button"
                            onClick={() => removeAttribute(index)}
                            className="btn btn-xs btn-error"
                            >
                            <Trash2 size={14} />
                            </button>
                        </div>
                        ))}
                    </div>
                    )}
                </div>
                </div>
            </div>
            
            <button
                onClick={uploadMetadata}
                disabled={!formData.name || !formData.description || !formData.image || metadataUploading}
                className="btn btn-primary w-full"
            >
                {metadataUploading ? (
                <span className="loading loading-spinner"></span>
                ) : (
                'Subir Metadatos a Pinata'
                )}
            </button>
            
            {metadataResult && (
                <div className="mt-6 p-4 bg-gray-700 rounded-lg">
                <h3 className="text-lg font-medium mb-2">✅ Metadatos subidos exitosamente</h3>
                <p className="text-sm text-gray-300 mb-2">URL de los metadatos en IPFS:</p>
                <a 
                    href={metadataResult.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline break-all"
                >
                    {metadataResult.url}
                </a>
                <p className="text-sm text-gray-300 mt-2">Hash IPFS: <code className="bg-gray-800 px-2 py-1 rounded">{metadataResult.ipfsHash}</code></p>
                </div>
            )}
            </div>
        )}

        {/* Sección 4: Vista previa */}
        {activeTab === 'preview' && metadataResult && (
            <div className="bg-gray-800 p-6 rounded-lg shadow-inner">
            <h2 className="text-2xl font-semibold mb-6 flex items-center">
                <span className="bg-green-500 text-white p-2 rounded-full mr-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                </svg>
                </span>
                Vista Previa del NFT
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gray-900 p-4 rounded-lg">
                <h3 className="text-xl font-bold mb-4 text-center">Imagen del NFT</h3>
                {imagePreview ? (
                    <img 
                    src={imagePreview} 
                    alt="NFT Preview" 
                    className="w-full rounded-lg border-2 border-purple-500"
                    />
                ) : (
                    <div className="h-64 flex items-center justify-center bg-gray-800 rounded-lg">
                    <p className="text-gray-500">No hay imagen</p>
                    </div>
                )}
                </div>
                
                <div>
                <h3 className="text-xl font-bold mb-4">Detalles del NFT</h3>
                
                <div className="mb-6">
                    <h4 className="text-lg font-semibold mb-2">{formData.name || 'Nombre no especificado'}</h4>
                    <p className="text-gray-300">{formData.description || 'Descripción no proporcionada'}</p>
                    
                    {formData.external_url && (
                    <div className="mt-2">
                        <a 
                        href={formData.external_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:underline text-sm"
                        >
                        {formData.external_url}
                        </a>
                    </div>
                    )}
                </div>
                
                {attributes.length > 0 && (
                    <div>
                    <h4 className="text-lg font-semibold mb-2">Atributos</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {attributes.map((attr, index) => (
                        <div key={index} className="bg-gray-700 p-2 rounded">
                            <div className="text-sm font-medium">{attr.trait_type}</div>
                            <div className="flex justify-between items-center">
                            <span>{attr.value}</span>
                            {attr.display_type && (
                                <span className="text-xs bg-gray-600 px-1 rounded">
                                {attr.display_type}
                                </span>
                            )}
                            </div>
                        </div>
                        ))}
                    </div>
                    </div>
                )}
                
                <div className="mt-6">
                    <h4 className="text-lg font-semibold mb-2">Enlaces IPFS</h4>
                    <div className="space-y-2">
                    <div>
                        <p className="text-sm text-gray-400">Imagen:</p>
                        <a 
                        href={imageResult.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:underline text-sm break-all"
                        >
                        {imageResult.url}
                        </a>
                    </div>
                    <div>
                        <p className="text-sm text-gray-400">Metadatos:</p>
                        <a 
                        href={metadataResult.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:underline text-sm break-all"
                        >
                        {metadataResult.url}
                        </a>
                    </div>
                    </div>
                </div>
                </div>
            </div>
            
            <div className="mt-8 p-4 bg-gray-700 rounded-lg">
                <h3 className="text-lg font-semibold mb-2">JSON de Metadatos Subido</h3>
                <pre className="bg-gray-900 p-4 rounded-lg overflow-x-auto text-sm">
                {JSON.stringify(metadataResult.metadata, null, 2)}
                </pre>
            </div>
            </div>
        )}

        {/* Agregar justo antes del cierre del último div (después del bloque del JSON) */}
        <div className="mt-6">
            <button
                onClick={mintNFT}
                disabled={minting || !metadataResult}
                className="btn btn-accent w-full"
            >
                {minting ? (
                <>
                    <span className="loading loading-spinner"></span>
                    Minteando NFT...
                </>
                ) : (
                '🎉 Mintear NFT en Blockchain'
                )}
            </button>

            {mintResult && (
                <div className={`mt-4 p-4 rounded-lg ${mintResult.success ? 'bg-green-900' : 'bg-red-900'}`}>
                {mintResult.success ? (
                    <>
                    <h3 className="font-bold">✅ NFT Minteado con Éxito!</h3>
                    <p className="text-sm mt-1">
                        <a 
                        href={`https://sepolia.etherscan.io/tx/${mintResult.txHash}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="underline"
                        >
                        Ver transacción en Etherscan
                        </a>
                    </p>
                    {mintResult.tokenId && (
                        <p className="text-sm mt-1">Token ID: {mintResult.tokenId}</p>
                    )}
                    </>
                ) : (
                    <>
                    <h3 className="font-bold">❌ Error al Mintear</h3>
                    <p className="text-sm mt-1">{mintResult.error}</p>
                    </>
                )}
                </div>
            )}
        </div>

        </div>
    );
};

export default CreateNFT;