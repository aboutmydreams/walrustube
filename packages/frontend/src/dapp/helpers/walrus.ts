import { WALRUS_PUBLISHER_URL } from '../config/network'

export async function uploadToWalrus(file: File): Promise<string> {
    const response = await fetch(`${WALRUS_PUBLISHER_URL}/v1/store`, {
        method: 'PUT',
        body: file,
    })

    if (!response.ok) {
        throw new Error(`Failed to upload to Walrus: ${response.statusText}`)
    }

    const data = await response.json()
    // The response format might vary, assuming it returns the blob object with blobId
    // Based on Walrus docs: { "newlyCreated": { "blobObject": { "blobId": "..." } } }
    // or { "alreadyCertified": { "blobId": "..." } }

    if (data.newlyCreated) {
        return data.newlyCreated.blobObject.blobId
    } else if (data.alreadyCertified) {
        return data.alreadyCertified.blobId
    } else {
        throw new Error('Unexpected response from Walrus')
    }
}
