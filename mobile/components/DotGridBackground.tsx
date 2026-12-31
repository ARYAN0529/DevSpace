import React, { useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

const DOT_SPACING = 18;
const DOT_SIZE = 2;

export const DotGridBackground = React.memo(function DotGridBackground() {
  const { width, height } = useWindowDimensions();

  const { columns, rows } = useMemo(() => {
    const cols = Math.ceil(width / DOT_SPACING) + 1;
    const rws = Math.ceil(height / DOT_SPACING) + 1;
    return {
      columns: Array.from({ length: cols }, (_, i) => i),
      rows: Array.from({ length: rws }, (_, i) => i),
    };
  }, [width, height]);

  return (
    <View style={styles.container} pointerEvents="none">
      {rows.map((row) => (
        <View key={row} style={styles.row}>
          {columns.map((col) => (
            <View key={col} style={styles.dotCell}>
              <View style={styles.dot} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#FAF9F6',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    height: DOT_SPACING,
  },
  dotCell: {
    width: DOT_SPACING,
    height: DOT_SPACING,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    backgroundColor: '#DFE2E6',
  },
});
