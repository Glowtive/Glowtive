import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

// Rounded viewfinder with thick corner brackets + mid-edge ticks
export default function ScanFrame({ size, children, color = '#BFC2AE' }) {
  const s = size, r = 14, w = 5, c = s * 0.18, m = s * 0.11;
  const h = w / 2;
  const d = [
    // corners
    `M${h} ${c} V${r} Q${h} ${h} ${r} ${h} H${c}`,
    `M${s - c} ${h} H${s - r} Q${s - h} ${h} ${s - h} ${r} V${c}`,
    `M${s - h} ${s - c} V${s - r} Q${s - h} ${s - h} ${s - r} ${s - h} H${s - c}`,
    `M${c} ${s - h} H${r} Q${h} ${s - h} ${h} ${s - r} V${s - c}`,
    // mid ticks
    `M${s / 2 - m} ${h} H${s / 2 + m}`, `M${s / 2 - m} ${s - h} H${s / 2 + m}`,
    `M${h} ${s / 2 - m} V${s / 2 + m}`, `M${s - h} ${s / 2 - m} V${s / 2 + m}`,
  ].join(' ');
  return (
    <View style={{ width: s, height: s }}>
      <View style={[StyleSheet.absoluteFill, { margin: w, borderRadius: r - 4, overflow: 'hidden' }]}>{children}</View>
      <Svg width={s} height={s} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
      </Svg>
    </View>
  );
}
