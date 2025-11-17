import React, { useEffect, useMemo, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, Easing } from 'react-native';

const { height } = Dimensions.get('window');
const PARTICLE_COUNT = 30; 

const stylesOverlay = StyleSheet.create({
    snowDot: {
        position: 'absolute',
        width: 4, 
        height: 4,
        borderRadius: 2,
        backgroundColor: 'white',
        opacity: 0.8,
    },
    rainLine: {
        position: 'absolute',
        width: 1.5, 
        height: 12,
        backgroundColor: '#4E9FFD', 
    },
});

export const SnowOverlay = () => {
    const particles = useMemo(() => {
        return Array.from({ length: PARTICLE_COUNT }).map((_, i) => ({
            id: i,
            x: Math.random() * 100, 
            duration: 4000 + Math.random() * 2000, 
            fallAnim: new Animated.Value(Math.random()), 
        }));
    }, []);

    useEffect(() => {
        particles.forEach(p => {
            Animated.loop(
                Animated.timing(p.fallAnim, {
                    toValue: 1,
                    duration: p.duration,
                    easing: Easing.linear,
                    useNativeDriver: true,
                })
            ).start();
        });
    }, [particles]);

    return (
        <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
            {particles.map(p => {
                const translateY = p.fallAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-height, height], 
                });

                return (
                    <Animated.View
                        key={p.id}
                        style={[
                            stylesOverlay.snowDot,
                            {
                                left: `${p.x}%`,
                                transform: [{ translateY }],
                            },
                        ]}
                    />
                );
            })}
        </View>
    );
};


export const RainOverlay = () => {
    const particles = useMemo(() => {
        return Array.from({ length: PARTICLE_COUNT }).map((_, i) => ({
            id: i,
            x: Math.random() * 100,
            duration: 200 + Math.random() * 200, 
            fallAnim: new Animated.Value(Math.random()),
        }));
    }, []);

    useEffect(() => {
        particles.forEach(p => {
            Animated.loop(
                Animated.timing(p.fallAnim, {
                    toValue: 1,
                    duration: p.duration,
                    easing: Easing.linear,
                    useNativeDriver: true,
                })
            ).start();
        });
    }, [particles]);

    return (
        <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
            {particles.map(p => {
                const translateY = p.fallAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-height, height],
                });

                const opacity = p.fallAnim.interpolate({
                     inputRange: [0, 0.5, 1],
                     outputRange: [0.8, 0.4, 0.8],
                });

                return (
                    <Animated.View
                        key={p.id}
                        style={[
                            stylesOverlay.rainLine,
                            {
                                left: `${p.x}%`,
                                opacity,
                                transform: [{ translateY }],
                            },
                        ]}
                    />
                );
            })}
        </View>
    );
};