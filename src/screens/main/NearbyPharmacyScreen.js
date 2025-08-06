import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Linking,
  Animated,
  Image,
  ToastAndroid,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { pick, types, isCancel } from '@react-native-documents/picker';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../styles/colors';
import { TYPOGRAPHY } from '../../styles/typography';
import PharmacyCard from '../../components/common/PharmacyCard';
import UploadOptions from '../../components/common/UploadOptions';
import Button from '../../components/common/Button';
import FadeInAnimation from '../../components/animations/FadeInAnimation';
import { uploadFile } from '../../services/storage';

// Toast function for cross-platform
const showToast = (message) => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('Success', message);
  }
};

// Bouncy Icon Component
const BouncyIcon = ({ name, color, size = 24, style }) => {
  const bounceAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.spring(bounceAnim, {
          toValue: 1,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.spring(bounceAnim, {
          toValue: 0,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    
    return () => animation.stop();
  }, [bounceAnim]);

  return (
    <Animated.View
      style={[
        {
          transform: [
            {
              translateY: bounceAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -8],
              }),
            },
          ],
        },
        style,
      ]}
    >
      <Icon name={name} size={size} color={color} />
    </Animated.View>
  );
};

// Updated UploadOptions Component with Bouncy Icons
const UploadOptionsWithBounce = ({ onUploadLink, onUploadFile }) => {
  return (
    <View style={uploadOptionsStyles.container}>
      <TouchableOpacity
        style={uploadOptionsStyles.option}
        onPress={onUploadLink}
        activeOpacity={0.7}
      >
        <View style={uploadOptionsStyles.iconContainer}>
          <BouncyIcon name="link" color={COLORS.primary} size={24} />
        </View>
        <Text style={uploadOptionsStyles.optionText}>Upload Link</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={uploadOptionsStyles.option}
        onPress={onUploadFile}
        activeOpacity={0.7}
      >
        <View style={uploadOptionsStyles.iconContainer}>
          <BouncyIcon name="upload-file" color={COLORS.primary} size={24} />
        </View>
        <Text style={uploadOptionsStyles.optionText}>Upload File</Text>
      </TouchableOpacity>
    </View>
  );
};

// Uploaded File Display Component
const UploadedFileDisplay = ({ file, onRemove }) => {
  const isPDF = file.type === 'application/pdf';
  
  return (
    <FadeInAnimation delay={100}>
      <View style={uploadedFileStyles.container}>
        <View style={uploadedFileStyles.fileInfo}>
          {isPDF ? (
            <View style={uploadedFileStyles.pdfIconContainer}>
              <Icon name="picture-as-pdf" size={40} color={COLORS.error} />
            </View>
          ) : (
            <Image 
              source={{ uri: file.uri }} 
              style={uploadedFileStyles.thumbnail}
              resizeMode="cover"
            />
          )}
          <View style={uploadedFileStyles.fileDetails}>
            <Text style={uploadedFileStyles.fileName} numberOfLines={1}>
              {file.name}
            </Text>
            <Text style={uploadedFileStyles.fileSize}>
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={onRemove} style={uploadedFileStyles.removeButton}>
          <Icon name="close" size={20} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </FadeInAnimation>
  );
};

const uploadedFileStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 8,
    marginVertical: 10,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  thumbnail: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: COLORS.background,
  },
  pdfIconContainer: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 8,
  },
  fileDetails: {
    marginLeft: 12,
    flex: 1,
  },
  fileName: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    fontWeight: '500',
  },
  fileSize: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  removeButton: {
    padding: 8,
  },
});

const uploadOptionsStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 20,
  },
  option: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    minWidth: 120,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconContainer: {
    marginBottom: 8,
  },
  optionText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    fontWeight: '500',
  },
});

const NearbyPharmacyScreen = ({ navigation }) => {
  const [uploading, setUploading] = useState(false); // For file upload process
  const [continuing, setContinuing] = useState(false); // For continue button
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedLink, setUploadedLink] = useState(null);

  // Mock pharmacy data
  const pharmacies = [
    {
      id: 1,
      name: 'Path lab pharmacy',
      distance: '5km Away',
      rating: '4.5',
      reviewCount: '120',
      image: require('../../assets/images/Rectangle36.png'),
    },
    {
      id: 2,
      name: '24 pharmacy',
      distance: '5km Away',
      rating: '4.5',
      reviewCount: '120',
      image: require('../../assets/images/Rectangle37.png'),
    },
  ];

  const handleUploadLink = () => {
    Alert.prompt(
      'Upload Link',
      'Please enter the prescription link:',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Upload',
          onPress: (link) => {
            if (link && link.trim()) {
              setUploadedLink(link);
              setUploadedFile(null); // Clear file if link is uploaded
              Alert.alert('Success', 'Link uploaded successfully!');
            }
          },
        },
      ],
      'plain-text',
      '',
      'url'
    );
  };

  const handleUploadFile = async () => {
    try {
      const result = await pick({
        type: [types.images, types.pdf],
        allowMultiSelection: false,
        copyTo: 'cachesDirectory',
      });

      const file = result[0];
      const supportedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
      
      if (!supportedTypes.includes(file.type)) {
        Alert.alert('Unsupported File', 'Please select PNG, JPG, JPEG, or PDF files only.');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        Alert.alert('File Too Large', 'Please select files smaller than 10MB.');
        return;
      }

      setUploading(true);
      
      try {
        const uploadedFileResult = await uploadFile(
          file.fileCopyUri || file.uri,
          file.name,
          file.type
        );

        // Set the uploaded file data for display
        setUploadedFile({
          name: file.name,
          size: file.size,
          type: file.type,
          uri: file.fileCopyUri || file.uri,
          uploadResult: uploadedFileResult
        });
        setUploadedLink(null); // Clear link if file is uploaded
        
        Alert.alert('Success', 'File uploaded successfully!');
      } catch (uploadError) {
        throw uploadError;
      }
    } catch (error) {
      if (isCancel(error)) {
        console.log('User cancelled document picker');
      } else {
        Alert.alert('Upload Failed', error.message || 'An error occurred while uploading the file');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
  };

  const handleRemoveLink = () => {
    setUploadedLink(null);
  };

  const handleContinue = () => {
    if (uploadedFile || uploadedLink) {
      setContinuing(true);
      
      // Simulate a brief delay for better UX
      setTimeout(() => {
        // Clear the uploaded content
        setUploadedFile(null);
        setUploadedLink(null);
        
        // Show toast message
        showToast('Prescription uploaded successfully!');
        
        setContinuing(false);
        
        // Navigate back or to next screen
        // navigation.navigate('NextScreen'); // Uncomment if you want to navigate
      }, 500);
      
    } else {
      Alert.alert('No Upload', 'Please upload a file or link before continuing.');
    }
  };

  const handlePharmacyPress = (pharmacy) => {
    Alert.alert(
      pharmacy.name,
      `Distance: ${pharmacy.distance}\nRating: ${pharmacy.rating} stars`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Get Directions',
          onPress: () => {
            Linking.openURL('https://maps.google.com/');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      
      {/* Header */}
      <FadeInAnimation delay={100}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          
          <View style={styles.locationContainer}>
            <BouncyIcon name="location-on" color={COLORS.textSecondary} size={20} />
            <Text style={styles.locationText}>Mohali</Text>
          </View>
          
          <View style={{ width: 24 }} />
        </View>
      </FadeInAnimation>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Title */}
        <FadeInAnimation delay={200}>
          <Text style={styles.title}>Pharmacy Nearby</Text>
        </FadeInAnimation>

        {/* Pharmacy Cards */}
        <View style={styles.pharmacySection}>
          {pharmacies.map((pharmacy, index) => (
            <FadeInAnimation key={pharmacy.id} delay={300 + index * 100}>
              <PharmacyCard
                {...pharmacy}
                onPress={() => handlePharmacyPress(pharmacy)}
                style={index === 0 ? { marginRight: 16 } : {}}
              />
            </FadeInAnimation>
          ))}
        </View>

        {/* Upload Prescription Section */}
        <FadeInAnimation delay={500}>
          <View style={styles.uploadSection}>
            <Text style={styles.uploadTitle}>Upload Prescription</Text>
            <Text style={styles.uploadSubtitle}>
              We will show the pharmacy that fits as per your prescription.
            </Text>
            
            {/* Show uploaded content */}
            {uploadedFile && (
              <UploadedFileDisplay 
                file={uploadedFile} 
                onRemove={handleRemoveFile}
              />
            )}
            
            {uploadedLink && (
              <FadeInAnimation delay={100}>
                <View style={styles.uploadedLinkContainer}>
                  <Icon name="link" size={20} color={COLORS.primary} />
                  <Text style={styles.uploadedLinkText} numberOfLines={1}>
                    {uploadedLink}
                  </Text>
                  <TouchableOpacity onPress={handleRemoveLink}>
                    <Icon name="close" size={20} color={COLORS.error} />
                  </TouchableOpacity>
                </View>
              </FadeInAnimation>
            )}
            
            {/* Only show upload options if nothing is uploaded */}
            {!uploadedFile && !uploadedLink && (
              <UploadOptionsWithBounce
                onUploadLink={handleUploadLink}
                onUploadFile={handleUploadFile}
              />
            )}
            
            <Button
              title="Continue"
              onPress={handleContinue}
              loading={continuing} // Use continuing state instead of uploading
              variant="success"
              style={styles.continueButton}
            />
          </View>
        </FadeInAnimation>
      </ScrollView>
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
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginLeft: 4,
    fontWeight: '600',
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    fontWeight: 'bold',
    marginVertical: 20,
  },
  pharmacySection: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  uploadSection: {
    marginBottom: 20,
  },
  uploadTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  uploadSubtitle: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  uploadedLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 8,
    marginVertical: 10,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  uploadedLinkText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    marginLeft: 8,
    flex: 1,
  },
  continueButton: {
    backgroundColor: COLORS.success,
    marginTop: 20,
  },
});

export default NearbyPharmacyScreen;
