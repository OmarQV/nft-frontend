// src/services/pinata.js

const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY;
const PINATA_API_SECRET = import.meta.env.VITE_PINATA_API_SECRET;
const PINATA_API_URL = 'https://api.pinata.cloud';
const PINATA_GATEWAY_URL = 'https://gateway.pinata.cloud/ipfs';

// Verificar que las credenciales estén configuradas
if (!PINATA_API_KEY || !PINATA_API_SECRET) {
    console.error('⚠️ PINATA_API_KEY y PINATA_API_SECRET deben estar configuradas en .env');
}

/**
 * Headers comunes para las peticiones a Pinata
 */
const getPinataHeaders = () => ({
    'pinata_api_key': PINATA_API_KEY,
    'pinata_secret_api_key': PINATA_API_SECRET,
});

/**
 * Prueba la conexión con Pinata
 * @returns {Promise<boolean>} true si la conexión es exitosa
 */
export const testConnection = async () => {
    try {
        console.log('🧪 Probando conexión con Pinata...');
        
        const response = await fetch(`${PINATA_API_URL}/data/testAuthentication`, {
        method: 'GET',
        headers: {
            ...getPinataHeaders(),
        },
        });

        if (response.ok) {
        const data = await response.json();
        console.log('✅ Conexión exitosa con Pinata:', data.message);
        return true;
        } else {
        const errorData = await response.json();
        console.error('❌ Error de autenticación:', errorData);
        return false;
        }
    } catch (error) {
        console.error('❌ Error conectando con Pinata:', error);
        return false;
    }
};

/**
 * Sube una imagen a IPFS usando Pinata
 * @param {File} file - Archivo de imagen
 * @param {string} name - Nombre para el archivo (opcional)
 * @returns {Promise<Object>} Objeto con hash IPFS y URL
 */
export const uploadImageToPinata = async (file, name = null) => {
    try {
        console.log('📷 Subiendo imagen a Pinata...', file.name);

        // Validar que sea un archivo de imagen
        if (!file.type.startsWith('image/')) {
        throw new Error('El archivo debe ser una imagen');
        }

        // Validar tamaño (máximo 10MB)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
        throw new Error('La imagen no debe superar los 10MB');
        }

        const formData = new FormData();
        formData.append('file', file);

        // Metadata del archivo
        const metadata = JSON.stringify({
        name: name || file.name,
        keyvalues: {
            type: 'nft-image',
            uploadedAt: new Date().toISOString(),
        }
        });
        formData.append('pinataMetadata', metadata);

        const response = await fetch(`${PINATA_API_URL}/pinning/pinFileToIPFS`, {
        method: 'POST',
        headers: {
            ...getPinataHeaders(),
        },
        body: formData,
        });

        if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Error subiendo imagen: ${errorData.error}`);
        }

        const data = await response.json();
        const result = {
        success: true,
        ipfsHash: data.IpfsHash,
        pinSize: data.PinSize,
        timestamp: data.Timestamp,
        url: `${PINATA_GATEWAY_URL}/${data.IpfsHash}`,
        gatewayUrl: `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`
        };

        console.log('✅ Imagen subida exitosamente:', result);
        return result;

    } catch (error) {
        console.error('❌ Error subiendo imagen:', error);
        throw error;
    }
};

/**
 * Sube metadata JSON a IPFS usando Pinata
 * @param {Object} metadata - Objeto con metadata del NFT
 * @param {string} name - Nombre para el archivo JSON
 * @returns {Promise<Object>} Objeto con hash IPFS y URL
 */
export const uploadMetadataToPinata = async (metadata, name = 'nft-metadata') => {
    try {
        console.log('📄 Subiendo metadata a Pinata...', name);

        // Validar que el metadata tenga la estructura correcta
        const requiredFields = ['name', 'description', 'image'];
        for (const field of requiredFields) {
        if (!metadata[field]) {
            throw new Error(`El metadata debe incluir el campo: ${field}`);
        }
        }

        const body = {
        pinataContent: metadata,
        pinataMetadata: {
            name: `${name}.json`,
            keyvalues: {
            type: 'nft-metadata',
            nftName: metadata.name,
            uploadedAt: new Date().toISOString(),
            }
        }
        };

        const response = await fetch(`${PINATA_API_URL}/pinning/pinJSONToIPFS`, {
        method: 'POST',
        headers: {
            ...getPinataHeaders(),
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        });

        if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Error subiendo metadata: ${errorData.error}`);
        }

        const data = await response.json();
        const result = {
        success: true,
        ipfsHash: data.IpfsHash,
        pinSize: data.PinSize,
        timestamp: data.Timestamp,
        url: `${PINATA_GATEWAY_URL}/${data.IpfsHash}`,
        gatewayUrl: `https://gateway.pinata.cloud/ipfs/${data.IpfsHash}`,
        metadata: metadata
        };

        console.log('✅ Metadata subida exitosamente:', result);
        return result;

    } catch (error) {
        console.error('❌ Error subiendo metadata:', error);
        throw error;
    }
};

/**
 * Lista los archivos subidos a Pinata (útil para debugging)
 * @param {number} limit - Número de archivos a obtener (default: 10)
 * @returns {Promise<Array>} Array con lista de archivos
 */
export const listPinataFiles = async (limit = 10) => {
    try {
        console.log('📋 Obteniendo lista de archivos de Pinata...');

        const response = await fetch(
        `${PINATA_API_URL}/data/pinList?status=pinned&pageLimit=${limit}`,
        {
            method: 'GET',
            headers: {
            ...getPinataHeaders(),
            },
        }
        );

        if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Error obteniendo lista: ${errorData.error}`);
        }

        const data = await response.json();
        console.log(`✅ Obtenidos ${data.rows.length} archivos`);
        return data.rows;

    } catch (error) {
        console.error('❌ Error obteniendo lista de archivos:', error);
        throw error;
    }
};

/**
 * Elimina un archivo de Pinata
 * @param {string} ipfsHash - Hash IPFS del archivo a eliminar
 * @returns {Promise<boolean>} true si se eliminó correctamente
 */
export const unpinFile = async (ipfsHash) => {
    try {
        console.log('🗑️ Eliminando archivo de Pinata:', ipfsHash);

        const response = await fetch(`${PINATA_API_URL}/pinning/unpin/${ipfsHash}`, {
        method: 'DELETE',
        headers: {
            ...getPinataHeaders(),
        },
        });

        if (response.ok) {
        console.log('✅ Archivo eliminado exitosamente');
        return true;
        } else {
        const errorData = await response.json();
        console.error('❌ Error eliminando archivo:', errorData);
        return false;
        }

    } catch (error) {
        console.error('❌ Error eliminando archivo:', error);
        return false;
    }
};

/**
 * Crea un objeto metadata completo para NFT siguiendo el estándar OpenSea
 * @param {Object} nftData - Datos del NFT
 * @param {string} nftData.name - Nombre del NFT
 * @param {string} nftData.description - Descripción del NFT
 * @param {string} nftData.imageUrl - URL de la imagen en IPFS
 * @param {string} nftData.externalUrl - URL externa (opcional)
 * @param {Array} nftData.attributes - Array de atributos
 * @returns {Object} Metadata completo del NFT
 */
export const createNFTMetadata = (nftData) => {
    const { name, description, imageUrl, externalUrl, attributes = [] } = nftData;

    const metadata = {
        name,
        description,
        image: imageUrl,
        ...(externalUrl && { external_url: externalUrl }),
        attributes: attributes.map(attr => {
        const attribute = {
            trait_type: attr.trait_type,
            value: attr.value
        };

        // Agregar display_type si está especificado
        if (attr.display_type) {
            attribute.display_type = attr.display_type;
        }

        return attribute;
        })
    };

    console.log('📋 Metadata creado:', metadata);
    return metadata;
};

// Función helper para crear un NFT completo
export const createCompleteNFT = async (nftData, imageFile) => {
    try {
        console.log('🚀 Iniciando creación completa de NFT...');

        // 1. Subir imagen
        const imageResult = await uploadImageToPinata(imageFile, nftData.name);
        
        // 2. Crear metadata con la URL de la imagen
        const metadata = createNFTMetadata({
        ...nftData,
        imageUrl: imageResult.url
        });

        // 3. Subir metadata
        const metadataResult = await uploadMetadataToPinata(metadata, nftData.name);

        const completeResult = {
        success: true,
        name: nftData.name,
        image: imageResult,
        metadata: metadataResult,
        tokenURI: metadataResult.url // Este es el URI que se usa en el contrato
        };

        console.log('🎉 NFT creado completamente:', completeResult);
        return completeResult;

    } catch (error) {
        console.error('❌ Error creando NFT completo:', error);
        throw error;
    }
};