import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [sheet, setSheet] = useState(false);
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>expo/expo#55278</Text>
      <Pressable onPress={() => setSheet(true)} style={styles.openButton}>
        <Text>Open the same list in a page sheet</Text>
      </Pressable>
      <Presses where="Screen" />
    </View>
  );
}

function Presses({ where }: { where: string }) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.counter}>{where}</Text>
      {Array.from({ length: 40 }, (_, i) => (
        <View key={i} style={[styles.row, i % 2 ? styles.rowOdd : styles.rowEven]}>
          <Text style={styles.rowText}>row {i + 1}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 60, backgroundColor: '#fff' },
  title: { fontSize: 16, fontWeight: '600', paddingHorizontal: 16, paddingBottom: 8 },
  openButton: { padding: 16, backgroundColor: '#cde' },
  content: { padding: 24, gap: 16 },
  counter: { fontSize: 22, fontWeight: '600' },
  row: { height: 60, justifyContent: 'center', paddingHorizontal: 12 },
  rowEven: { backgroundColor: '#ddd' },
  rowOdd: { backgroundColor: '#eee' },
  rowText: { color: '#666' },
});
