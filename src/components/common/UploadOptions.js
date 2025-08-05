import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../../styles/colors';
import { TYPOGRAPHY } from '../../styles/typography';

const UploadOptions = ({ onUploadLink, onUploadFile }) => {
  return (
    <View style={styles.container}>
      <View style={styles.optionsContainer}>
        <TouchableOpacity
          style={styles.option}
          onPress={onUploadLink}
          activeOpacity={0.7}>
          <Icon name="link" size={32} color={COLORS.textSecondary} />
          <Text style={styles.optionText}>Upload Link</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.option}
          onPress={onUploadFile}
          activeOpacity={0.7}>
          <Icon name="file-upload" size={32} color={COLORS.primary} />
          <Text style={styles.optionText}>Upload File</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 1,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  option: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: 20,
  },
  optionText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    marginTop: 8,
    fontWeight: '500',
  },
});

export default UploadOptions;
