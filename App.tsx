import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [sheet, setSheet] = useState(false);
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>expo/expo#55278</Text>
      <Pressable onPress={() => setSheet(true)} style={styles.openButton}>
        <Text>Open the same list in a page sheet</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 60, backgroundColor: '#fff' },
  title: { fontSize: 16, fontWeight: '600', paddingHorizontal: 16, paddingBottom: 8 },
  openButton: { padding: 16, backgroundColor: '#cde' },
});
