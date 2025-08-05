import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../styles/colors';
import { TYPOGRAPHY } from '../../styles/typography';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import FadeInAnimation from '../../components/animations/FadeInAnimation';
import { logoutUser } from '../../services/auth';

const HomeScreen = ({ navigation }) => {
  const [showMenu, setShowMenu] = useState(false);

  const menuItems = [
    { title: 'Questions', icon: 'help-outline', screen: 'NearbyPharmacy' },
    { title: 'Reminders', icon: 'notification-important', screen: 'Reminders' },
    { title: 'Messages', icon: 'message', screen: 'Messages' },
    { title: 'Calendar', icon: 'event', screen: 'Calendar' },
  ];

  const renderMenuItem = (item, index) => (
    <FadeInAnimation key={item.title} delay={300 + index * 100}>
      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => {
          navigation.navigate(item.screen);
        }}
        activeOpacity={0.7}>
        <View style={styles.menuItemContent}>
          <Text style={styles.menuItemTitle}>{item.title}</Text>
          <View style={styles.menuItemIcon}>
            <Icon name={item.icon} size={24} color={COLORS.primary} />
          </View>
        </View>
      </TouchableOpacity>
    </FadeInAnimation>
  );

  const handleOrderNow = () => {
    navigation.navigate('NearbyPharmacy');
  };

  const handleShopNow = () => {
    console.log('Shop Now pressed');
  };

  const handleLogout = () => {
    setShowMenu(false);
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logoutUser();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Auth' }],
              });
            } catch (error) {
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  // Debug function to test menu toggle
  const toggleMenu = () => {
    console.log('Menu button pressed, current showMenu:', showMenu);
    setShowMenu(!showMenu);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      
      {/* Header */}
      <FadeInAnimation delay={100}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.menuButton}
            onPress={toggleMenu}
            activeOpacity={0.7}>
            <Icon name="menu" size={24} color={COLORS.text} />
          </TouchableOpacity>
          
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>Healthy</Text>
          </View>
          
          <TouchableOpacity style={styles.micButton}>
            <Icon name="mic" size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>
      </FadeInAnimation>

      {/* Menu Modal - Fixed */}
      <Modal
        visible={showMenu}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}>
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.overlayTouchable}
            activeOpacity={1}
            onPress={() => setShowMenu(false)}>
            <View style={styles.emptySpace} />
          </TouchableOpacity>
          
          <View style={styles.menuModal}>
            <TouchableOpacity 
              style={styles.menuOption}
              onPress={() => {
                setShowMenu(false);
                console.log('Profile pressed');
              }}
              activeOpacity={0.7}>
              <Icon name="person" size={24} color={COLORS.text} />
              <Text style={styles.menuOptionText}>Profile</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuOption}
              onPress={() => {
                setShowMenu(false);
                console.log('Settings pressed');
              }}
              activeOpacity={0.7}>
              <Icon name="settings" size={24} color={COLORS.text} />
              <Text style={styles.menuOptionText}>Settings</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.menuOption, styles.logoutOption]}
              onPress={handleLogout}
              activeOpacity={0.7}>
              <Icon name="logout" size={24} color={COLORS.error} />
              <Text style={[styles.menuOptionText, styles.logoutText]}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}>
        
        {/* Menu Grid */}
        <FadeInAnimation delay={200}>
          <View style={styles.menuGrid}>
            {menuItems.map((item, index) => renderMenuItem(item, index))}
          </View>
        </FadeInAnimation>

        {/* Upload Prescription Section */}
        <FadeInAnimation delay={700}>
          <View style={styles.uploadSection}>
            <Text style={styles.uploadTitle}>UPLOAD PRESCRIPTION</Text>
            <Text style={styles.uploadSubtitle}>
              Upload a Prescription and Tell Us What you Need. We do the Rest. !
            </Text>
            <Text style={styles.offerText}>
              Flat 25% OFF ON{'\n'}MEDICINES
            </Text>
            <Button
              title="ORDER NOW"
              onPress={handleOrderNow}
              style={styles.orderButton}
            />
          </View>
        </FadeInAnimation>

        {/* Medical Service Card */}
        <FadeInAnimation delay={900}>
          <Card
            title="Get the Best Medical Service"
            subtitle="Rem illum facere quo corporis Quis in saepe itaque ut quos parletur. Qui numquam rerum hic repudiandae rerum id amet tempore nam molestias omnis qui earum voluplatem!"
            backgroundColor={COLORS.greenCard}
            buttonText="SHOP NOW"
            buttonColor={COLORS.blueButton}
            onPress={handleShopNow}
          />
        </FadeInAnimation>

        {/* Health Products Offer Card */}
        <FadeInAnimation delay={1100}>
          <Card
            title="UPTO 80% offer"
            subtitle="On Health Products"
            backgroundColor={COLORS.purpleCard}
            buttonText="SHOP NOW"
            buttonColor={COLORS.blueButton}
            onPress={handleShopNow}
          />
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
  menuButton: {
    padding: 8,
    borderRadius: 4,
  },
  logoContainer: {
    flex: 1,
    alignItems: 'center',
  },
  logoText: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  micButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  // Fixed modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  overlayTouchable: {
    flex: 1,
  },
  emptySpace: {
    flex: 1,
  },
  menuModal: {
    position: 'absolute',
    top: 80,
    left: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 8,
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    minWidth: 150,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  logoutOption: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 8,
    paddingTop: 16,
  },
  menuOptionText: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    marginLeft: 12,
  },
  logoutText: {
    color: COLORS.error,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginVertical: 20,
  },
  menuItem: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuItemTitle: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    fontWeight: '500',
  },
  menuItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadSection: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  uploadTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  uploadSubtitle: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  offerText: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    fontWeight: '600',
    marginBottom: 16,
  },
  orderButton: {
    alignSelf: 'flex-start',
  },
});

export default HomeScreen;
