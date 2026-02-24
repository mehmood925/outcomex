const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
require('dotenv').config();
const {
  BlobServiceClient,
  StorageSharedKeyCredential,
} = require('@azure/storage-blob');
const {
  STORAGE_ACCOUNT_KEY,
  STORAGE_ACCOUNT_NAME,
  STORAGE_CONTAINER_NAME,
} = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

async function compressImagefile(file) {
  const inputBuffer = fs.readFileSync(file);
  return sharp(inputBuffer).jpeg({ quality: 60 }).toBuffer();
}

async function compressAndUploadImagesFromDrive() {
  const accountName = await getSecretFromKeyVault(STORAGE_ACCOUNT_NAME);
  const accountKey = await getSecretFromKeyVault(STORAGE_ACCOUNT_KEY);
  const containerName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);

  const sharedKeyCredential = new StorageSharedKeyCredential(
    accountName,
    accountKey
  );
  const blobServiceClient = new BlobServiceClient(
    `https://${accountName}.blob.core.windows.net`,
    sharedKeyCredential
  );

  return new Promise((resolve, reject) => {
    const containerClient = blobServiceClient.getContainerClient(containerName);
    const localFolderPath = path.resolve(__dirname, 'media/');

    // Read the contents of the local folder
    fs.readdir(localFolderPath, async (err, files) => {
      if (err) {
        // console.log('Error reading local folder:', err);
        reject(err);
        return;
      }

      // Process each file using array iteration
      try {
        await Promise.all(
          files.map(async (file) => {
            const filePath = path.join(localFolderPath, file);
            const fileName = path.basename(filePath);
            const extension = path.extname(filePath).toLowerCase();

            // Check if the file is a supported file type (jpg, jpeg, png, mp4)
            if (
              fs.statSync(filePath).isFile() &&
              ['.jpg', '.jpeg', '.png', '.mp4'].includes(extension)
            ) {
              let compressedBuffer;
              let contentType;

              // Compress image files
              if (['.jpg', '.jpeg', '.png'].includes(extension)) {
                compressedBuffer = await compressImagefile(filePath);
                contentType = `image/${extension.slice(1)}`;
              }
              // For mp4 files, directly read and upload
              else if (extension === '.mp4') {
                compressedBuffer = fs.readFileSync(filePath);
                contentType = 'video/mp4';
              }

              const blobName = `${fileName.slice(0, -extension.length)}_compressed${extension}`;
              const blockBlobClient =
                containerClient.getBlockBlobClient(blobName);
              await blockBlobClient.upload(
                compressedBuffer,
                compressedBuffer.length,
                {
                  blobHTTPHeaders: { blobContentType: contentType },
                }
              );

              // console.log(
              //   `File "${filePath}" compressed and uploaded to Azure Blob Storage as "${blobName}".`
              // );
            }
          })
        );

        resolve(); // Resolve the Promise when all files are uploaded
      } catch (error) {
        // console.log('Error compressing or uploading files:', error);
        reject(error);
      }
    });
  });
}

async function uploadPdfToBlob(pdfFilePath, containerClient) {
  const fileName = path.basename(pdfFilePath);
  const pdfBuffer = fs.readFileSync(pdfFilePath);

  const blobName = fileName;
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);

  await blockBlobClient.upload(pdfBuffer, pdfBuffer.length, {
    blobHTTPHeaders: { blobContentType: 'application/pdf' },
  });

  // console.log(
  //   `PDF file "${fileName}" uploaded to Azure Blob Storage as "${blobName}".`,
  // );
}

/* eslint-disable no-unused-vars */
async function compressAndUploadPdf() {
  const accountName = await getSecretFromKeyVault(STORAGE_ACCOUNT_NAME);
  const accountKey = await getSecretFromKeyVault(STORAGE_ACCOUNT_KEY);
  const containerName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);

  const sharedKeyCredential = new StorageSharedKeyCredential(
    accountName,
    accountKey
  );
  const blobServiceClient = new BlobServiceClient(
    `https://${accountName}.blob.core.windows.net`,
    sharedKeyCredential
  );
  const containerClient = blobServiceClient.getContainerClient(containerName);

  const localFolderPath = path.resolve(__dirname, '../data/sheets/pdf');

  fs.readdir(localFolderPath, async (err, files) => {
    if (err) {
      // console.error("Error reading local folder:", err);
      return;
    }

    try {
      await Promise.all(
        files.map(async (file) => {
          const filePath = path.join(localFolderPath, file);
          const extension = path.extname(filePath).toLowerCase();

          if (fs.statSync(filePath).isFile() && extension === '.pdf') {
            await uploadPdfToBlob(filePath, containerClient);
          }
        })
      );
      // console.log("All PDF files uploaded successfully.");
    } catch (error) {
      // console.error("Error uploading PDF files:", error);
    }
  });
}

(async () => {
  await compressAndUploadImagesFromDrive();
})();
