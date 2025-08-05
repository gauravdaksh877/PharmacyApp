import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { pick, types, isCancel } from '@react-native-documents/picker'; // Updated import
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../../styles/colors';
import { TYPOGRAPHY } from '../../styles/typography';
import Button from '../../components/common/Button';
import FadeInAnimation from '../../components/animations/FadeInAnimation';
import { uploadFile } from '../../services/storage';

const UPLOADED_FILES_KEY = 'uploaded_files';

const RemindersScreen = ({ navigation }) => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadUploadedFiles();
  }, []);

  const loadUploadedFiles = async () => {
    try {
      const savedFiles = await AsyncStorage.getItem(UPLOADED_FILES_KEY);
      if (savedFiles) {
        setUploadedFiles(JSON.parse(savedFiles));
      }
    } catch (error) {
      console.error('Error loading files:', error);
    }
  };

  const saveUploadedFiles = async (files) => {
    try {
      await AsyncStorage.setItem(UPLOADED_FILES_KEY, JSON.stringify(files));
    } catch (error) {
      console.error('Error saving files:', error);
    }
  };

  const pickDocument = async () => {
    try {
      // Updated API usage with new package
      const result = await pick({
        type: [types.images, types.pdf], // Updated types usage
        allowMultiSelection: false,
        copyTo: 'cachesDirectory',
      });

      const file = result[0];
      const supportedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
      
      if (!supportedTypes.includes(file.type)) {
        Alert.alert('Unsupported File', 'Please select PNG, JPG, JPEG, or PDF files only.');
        return;
      }

      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        Alert.alert('File Too Large', 'Please select files smaller than 10MB.');
        return;
      }

      uploadFileToStorage(file);
    } catch (error) {
      if (isCancel(error)) { // Updated cancellation check
        console.log('User cancelled document picker');
      } else {
        Alert.alert('Error', 'Failed to pick document');
      }
    }
  };

  const uploadFileToStorage = async (file) => {
    setUploading(true);
    try {
      const uploadedFile = await uploadFile(
        file.fileCopyUri || file.uri,
        file.name,
        file.type
      );

      const newFiles = [...uploadedFiles, uploadedFile];
      setUploadedFiles(newFiles);
      await saveUploadedFiles(newFiles);

      Alert.alert('Success', 'File uploaded successfully!');
    } catch (error) {
      Alert.alert('Upload Failed', error.message);
    } finally {
      setUploading(false);
    }
  };

  const deleteFile = async (fileId) => {
    Alert.alert(
      'Delete File',
      'Are you sure you want to delete this file?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const newFiles = uploadedFiles.filter(file => file.id !== fileId);
            setUploadedFiles(newFiles);
            await saveUploadedFiles(newFiles);
          },
        },
      ]
    );
  };

  const getFileIcon = (fileType) => {
    if (fileType.startsWith('image/')) {
      return 'image';
    } else if (fileType === 'application/pdf') {
      return 'picture-as-pdf';
    }
    return 'insert-drive-file';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderFileItem = ({ item, index }) => (
    <FadeInAnimation delay={index * 100}>
      <View style={styles.fileItem}>
        <View style={styles.fileInfo}>
          <View style={styles.fileIconContainer}>
            <Icon
              name={getFileIcon(item.type)}
              size={24}
              color={COLORS.primary}
            />
          </View>
          <View style={styles.fileDetails}>
            <Text style={styles.fileName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.fileSize}>
              {formatFileSize(item.size)} • {new Date(item.uploadedAt).toLocaleDateString()}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => deleteFile(item.id)}
          style={styles.deleteButton}>
          <Icon name="delete" size={20} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </FadeInAnimation>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reminders</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <FadeInAnimation delay={200}>
          <View style={styles.uploadSection}>
            <Button
              title="Upload Document"
              onPress={pickDocument}
              loading={uploading}
              style={styles.uploadButton}
            />
            <Text style={styles.supportedFormats}>
              Supported formats: PNG, JPG, JPEG, PDF (Max 10MB)
            </Text>
          </View>
        </FadeInAnimation>

        <View style={styles.filesSection}>
          <Text style={styles.sectionTitle}>
            Uploaded Files ({uploadedFiles.length})
          </Text>

          {uploadedFiles.length === 0 ? (
            <FadeInAnimation delay={400}>
              <View style={styles.emptyState}>
                <Icon name="folder-open" size={64} color={COLORS.textLight} />
                <Text style={styles.emptyText}>No files uploaded yet</Text>
                <Text style={styles.emptySubtext}>
                  Upload your medical documents to keep them organized
                </Text>
              </View>
            </FadeInAnimation>
          ) : (
            <FlatList
              data={uploadedFiles}
              renderItem={renderFileItem}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.filesList}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.surface,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  uploadSection: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  uploadButton: {
    marginBottom: 12,
  },
  supportedFormats: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  filesSection: {
    flex: 1,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textSecondary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  filesList: {
    paddingBottom: 20,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  fileInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  fileIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    fontWeight: '500',
    marginBottom: 4,
  },
  fileSize: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  deleteButton: {
    padding: 8,
  },
});

export default RemindersScreen;
