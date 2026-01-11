// components/ProgressDots.tsx
import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';

type ProgressDotsProps = {
  currentStep: number;
  totalSteps: number;
};

export const ProgressDots: React.FC<ProgressDotsProps> = ({ currentStep, totalSteps }) => {
  return (
    <View style={styles.container}>
      {[...Array(totalSteps)].map((_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            {
              backgroundColor: index === currentStep ? '#FF5722' : '#E0E0E0',
              width: index === currentStep ? 24 : 8,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: 120,
    width: '100%',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
    /*transition: '0.3s ease',*/
  },
});