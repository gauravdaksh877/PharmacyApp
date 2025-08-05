import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { pick, types, isCancel } from '@react-native-documents/picker'; // Updated import
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../styles/colors';
import { TYPOGRAPHY } from '../../styles/typography';
import PharmacyCard from '../../components/common/PharmacyCard';
import UploadOptions from '../../components/common/UploadOptions';
import Button from '../../components/common/Button';
import FadeInAnimation from '../../components/animations/FadeInAnimation';
import { uploadFile } from '../../services/storage';

const NearbyPharmacyScreen = ({ navigation }) => {
  const [uploading, setUploading] = useState(false);

  // Mock pharmacy data
  const pharmacies = [
    {
      id: 1,
      name: 'Path lab pharmacy',
      distance: '5km Away',
      rating: '4.5',
      reviewCount: '120',
      // image: require('../../assets/images/pharmacy1.jpg'), // You'll need to add these images
    },
    {
      id: 2,
      name: '24 pharmacy',
      distance: '5km Away',
      rating: '4.5',
      reviewCount: '120',
      // image: require('../../assets/images/pharmacy2.jpg'), // You'll need to add these images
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
              // Handle link upload logic here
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

      setUploading(true);
      const uploadedFile = await uploadFile(
        file.fileCopyUri || file.uri,
        file.name,
        file.type
      );

      Alert.alert('Success', 'File uploaded successfully!');
    } catch (error) {
      if (isCancel(error)) { // Updated cancellation check
        console.log('User cancelled document picker');
      } else {
        Alert.alert('Upload Failed', error.message || 'An error occurred while uploading the file');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleContinue = () => {
    Alert.alert(
      'Continue',
      'Prescription uploaded! We will find the best pharmacy for you.',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  const handlePharmacyPress = (pharmacy) => {
    Alert.alert(
      pharmacy.name,
      `Distance: ${pharmacy.distance}\nRating: ${pharmacy.rating} stars`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Get Directions', onPress: () => {
          // Open maps or navigation app
          Linking.openURL('https://maps.google.com/');
        }},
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
            <Icon name="location-on" size={20} color={COLORS.textSecondary} />
            <Text style={styles.locationText}>Mohali</Text>
          </View>
          
          <View style={{ width: 24 }} />
        </View>
      </FadeInAnimation>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}>
        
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
            
            <UploadOptions
              onUploadLink={handleUploadLink}
              onUploadFile={handleUploadFile}
            />
            
            <Button
              title="Continue"
              onPress={handleContinue}
              loading={uploading}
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
    paddingBottom: 100, // Account for bottom tab bar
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
  continueButton: {
    backgroundColor: COLORS.success,
  },
});

export default NearbyPharmacyScreen;
