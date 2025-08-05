import storage from '@react-native-firebase/storage';
import { getCurrentUser } from './auth';

export const uploadFile = async (fileUri, fileName, fileType) => {
  try {
    const user = await getCurrentUser();
    if (!user) throw new Error('User not authenticated');

    const reference = storage().ref(`uploads/${user.uid}/${Date.now()}_${fileName}`);
    
    // Upload file
    const task = reference.putFile(fileUri);
    
    return new Promise((resolve, reject) => {
      task.on('state_changed', 
        (taskSnapshot) => {
          const progress = (taskSnapshot.bytesTransferred / taskSnapshot.totalBytes) * 100;
          console.log(`Upload is ${progress}% done`);
        }, 
        (error) => {
          reject(error);
        }, 
        async () => {
          try {
            const downloadURL = await reference.getDownloadURL();
            const uploadData = {
              id: Date.now().toString(),
              name: fileName,
              type: fileType,
              url: downloadURL,
              uploadedAt: new Date().toISOString(),
              size: taskSnapshot.totalBytes,
            };
            resolve(uploadData);
          } catch (error) {
            reject(error);
          }
        }
      );
    });
  } catch (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }
};

export const deleteFile = async (fileUrl) => {
  try {
    const reference = storage().refFromURL(fileUrl);
    await reference.delete();
  } catch (error) {
    throw new Error(`Delete failed: ${error.message}`);
  }
};
