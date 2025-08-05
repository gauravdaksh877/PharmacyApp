import React, { useEffect, useRef } from 'react';
import { Animated } from 'react-native';

const FadeInAnimation = ({ 
  children, 
  delay = 0, 
  duration = 500, 
  style,
  from = { opacity: 0, translateY: 30 }
}) => {
  const opacity = useRef(new Animated.Value(from.opacity)).current;
  const translateY = useRef(new Animated.Value(from.translateY)).current;

  useEffect(() => {
    const animations = [
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration,
        delay,
        useNativeDriver: true,
      }),
    ];

    Animated.parallel(animations).start();
  }, [delay, duration]);

  return (
    <Animated.View 
      style={[
        {
          opacity,
          transform: [{ translateY }],
        },
        style
      ]}>
      {children}
    </Animated.View>
  );
};

export default FadeInAnimation;
