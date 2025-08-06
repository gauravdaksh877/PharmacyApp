import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
  Animated,
  Image,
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
  const [slideLeftAnim] = useState(new Animated.Value(-400));
  const [slideRightAnim] = useState(new Animated.Value(400));

  const menuItems = [
    {
      title: 'Questions',
      icon: 'help-outline',
      screen: 'NearbyPharmacy',
      iconBg: '#E8F4FD',
      iconColor: '#2196F3'
    },
    {
      title: 'Reminders',
      icon: 'notifications',
      screen: 'Reminders',
      iconBg: '#FFF8E1',
      iconColor: '#FF9800'
    },
    {
      title: 'Messages',
      icon: 'chat_bubble_outline',
      screen: 'Messages',
      iconBg: '#E8F4FD',
      iconColor: '#2196F3'
    },
    {
      title: 'Calendar',
      icon: 'calendar_today',
      screen: 'Calendar',
      iconBg: '#E8F4FD',
      iconColor: '#2196F3'
    },
  ];

  useEffect(() => {
    // Start animations after initial components are loaded
    const timer = setTimeout(() => {
      // Medical Service Card slides in from left
      Animated.timing(slideLeftAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }).start();

      // Health Products Card slides in from right (with slight delay)
      setTimeout(() => {
        Animated.timing(slideRightAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }).start();
      }, 200);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const renderMenuItem = (item, index) => (
    <FadeInAnimation key={item.title} delay={300 + index * 100}>
      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => {
          navigation.navigate(item.screen);
        }}
        activeOpacity={0.7}>
        <View style={styles.menuItemContent}>
          <Text
            style={styles.menuItemTitle}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.title}
          </Text>
          <View style={[styles.menuItemIcon, { backgroundColor: item.iconBg }]}>
            <Icon name={item.icon} size={20} color={item.iconColor} />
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
            } catch {
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const toggleMenu = () => {
    setShowMenu(!showMenu);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <FadeInAnimation delay={100}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={toggleMenu}
            activeOpacity={0.7}>
            <View style={styles.hamburgerMenu}>
              <View style={styles.hamburgerLine} />
              <View style={styles.hamburgerLine} />
              <View style={styles.hamburgerLine} />
            </View>
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Image
              source={require('../../assets/images/Rectangle8.png')}
              style={styles.logo}
            />
          </View>

          <TouchableOpacity style={styles.micButton}>
            <Icon name="mic" size={20} color="#666" />
          </TouchableOpacity>
        </View>
      </FadeInAnimation>

      {/* Menu Modal */}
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

        {/* Menu Grid - 2x2 layout as shown in screenshot */}
        <FadeInAnimation delay={200}>
          <View style={styles.menuGrid}>
            {menuItems.map((item, index) => renderMenuItem(item, index))}
          </View>
        </FadeInAnimation>

        {/* Upload Prescription Section - White container as shown in screenshot */}
        <FadeInAnimation delay={700}>
          <View style={styles.uploadSection}>
            <Text style={styles.uploadTitle}>UPLOAD PRESCRIPTION</Text>
            <Text style={styles.uploadSubtitle}>
              Upload a Prescription and Tell Us What you Need. We do the Rest. !
            </Text>
            <Text style={styles.offerText}>
              Flat 25% OFF ON{'\n'}MEDICINES
            </Text>
            <TouchableOpacity style={styles.orderButton} onPress={handleOrderNow}>
              <Text style={styles.orderButtonText}>ORDER NOW</Text>
            </TouchableOpacity>
          </View>
        </FadeInAnimation>

        {/* Medical Service Card - Slides from Left */}
        <Animated.View
          style={[
            styles.animatedCard,
            { transform: [{ translateX: slideLeftAnim }] }
          ]}>
          <View style={styles.medicalServiceCard}>
            <View style={styles.serviceCardContent}>
              <Text style={styles.serviceTitle}>Get the Best{'\n'}Medical Service</Text>
              <Text style={styles.serviceDescription}>
                Rem illum facere quo corporis Quis in saepe{'\n'}itaque ut quos pariatur. Qui numquam rerum{'\n'}hic repudiandae rerum id amet tempore nam{'\n'}molestias omnis qui earum voluplatem!
              </Text>
            </View>
            <View style={styles.serviceIcon}>
              <Icon name="person" size={40} color="#4CAF50" />
            </View>
          </View>
        </Animated.View>

        {/* Health Products Offer Card - Slides from Right */}
        <Animated.View
          style={[
            styles.animatedCard,
            { transform: [{ translateX: slideRightAnim }] }
          ]}>
          <View style={styles.healthCard}>
            <View style={styles.healthCardContent}>
              <Text style={styles.offerBigText}>UPTO 80 %</Text>
              <Text style={styles.offerSmallText}>offer</Text>
              <Text style={styles.productsText}>On Health Products</Text>
              <TouchableOpacity style={styles.shopButton} onPress={handleShopNow}>
                <Text style={styles.shopButtonText}>SHOP NOW</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.pillsIconContainer}>
              <View style={styles.pillsIcon}>
                <Icon name="medication" size={30} color="#FF9800" />
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
  },
  menuButton: {
    padding: 8,
  },
  hamburgerMenu: {
    width: 20,
    height: 14,
    justifyContent: 'space-between',
  },
  hamburgerLine: {
    width: 20,
    height: 2,
    backgroundColor: '#000000',
    borderRadius: 1,
  },
  logoContainer: {
    flex: 1,
    alignItems: 'flex-start',
  },
  logo: {
    width: 120,
    height: 40,
    resizeMode: 'contain',
  },
  micButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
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
    backgroundColor: '#FFFFFF',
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
    borderTopColor: '#E0E0E0',
    marginTop: 8,
    paddingTop: 16,
  },
  menuOptionText: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    marginLeft: 12,
  },
  logoutText: {
    color: '#F44336',
  },
  scrollContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    
  },
  menuItem: {
    width: '48%', // 2 items per row with space between
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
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
    width: '100%',
  },
  
  menuItemTitle: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    fontWeight: '500',
  },
  menuItemIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    marginLeft: 4,
  },
  uploadSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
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
    lineHeight: 20,
  },
  orderButton: {
    backgroundColor: '#1C82DF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    elevation: 8,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  animatedCard: {
    marginBottom: 20,
  },
  medicalServiceCard: {
    backgroundColor: '#C8F5C4',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceCardContent: {
    flex: 1,
    paddingRight: 16,
  },
  serviceTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    lineHeight: 22,
  },
  serviceDescription: {
    fontSize: 12,
    color: '#555',
    lineHeight: 16,
  },
  serviceIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  healthCard: {
    backgroundColor: '#D7D0FF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  healthCardContent: {
    flex: 1,
  },
  offerBigText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    lineHeight: 32,
  },
  offerSmallText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '400',
  },
  productsText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  shopButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'flex-start',
    elevation: 8,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  shopButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  pillsIconContainer: {
    marginLeft: 16,
  },
  pillsIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
});

export default HomeScreen;
