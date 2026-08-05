import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/tokens';

export function TrustRing({ score, size = 54 }: { score: number; size?: number }) {
  const color = score >= 95 ? colors.gold : score >= 75 ? colors.emeraldLight : colors.warning;
  return (
    <View style={[styles.ring, { width: size, height: size, borderRadius: size / 2, borderColor: color }]}> 
      <Text style={[styles.score, { fontSize: size * 0.28 }]}>{score}</Text>
      <Text style={[styles.label, { fontSize: size * 0.11 }]}>TRUST</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center', justifyContent: 'center', borderWidth: 4, backgroundColor: colors.inkElevated },
  score: { color: colors.text, fontWeight: '800', lineHeight: 18 },
  label: { color: colors.textDim, fontWeight: '800', letterSpacing: 0.7 },
});
