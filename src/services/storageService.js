import { ref, uploadString, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "../firebase/config";

// Compress image using canvas
export const compressImage = (file, maxWidth = 800, maxHeight = 800, quality = 0.7) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Calculate new dimensions while maintaining aspect ratio
        let { width, height } = img;
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        // Create canvas and draw compressed image
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to data URL with compression
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// Upload image to Firebase Storage
export const uploadImage = async (imageData, path) => {
  try {
    // Create a reference to the image file
    const imageRef = ref(storage, path);
    
    // Upload the image
    await uploadString(imageRef, imageData, 'data_url');
    
    // Get the download URL
    const downloadURL = await getDownloadURL(imageRef);
    
    return { success: true, url: downloadURL };
  } catch (error) {
    console.error("Error uploading image:", error);
    return { success: false, error: error.message };
  }
};

// Delete image from Firebase Storage
export const deleteImage = async (path) => {
  try {
    const imageRef = ref(storage, path);
    await deleteObject(imageRef);
    return { success: true, message: "Image deleted successfully" };
  } catch (error) {
    console.error("Error deleting image:", error);
    return { success: false, error: error.message };
  }
};

// Compress and upload image
export const compressAndUploadImage = async (file, path, maxWidth = 800, maxHeight = 800, quality = 0.7) => {
  try {
    // Compress the image
    const compressedImageData = await compressImage(file, maxWidth, maxHeight, quality);
    
    // Upload the compressed image
    const result = await uploadImage(compressedImageData, path);
    
    return result;
  } catch (error) {
    console.error("Error compressing and uploading image:", error);
    return { success: false, error: error.message };
  }
};