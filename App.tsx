import { Button, Host } from '@expo/ui/swift-ui';
import { buttonStyle } from '@expo/ui/swift-ui/modifiers';
import { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';

export default function App() {
  const [sheet, setSheet] = useState(false);
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>expo/expo#55278</Text>
      <Pressable onPress={() => setSheet(true)} style={styles.openButton}>
        <Text>Open the same list in a page sheet</Text>
      </Pressable>
      <Presses where="Screen" />
      <Modal
        visible={sheet}
        presentationStyle="pageSheet"
        animationType="slide"
        onRequestClose={() => setSheet(false)}>
        <View style={styles.sheet}>
          <Pressable onPress={() => setSheet(false)} style={styles.openButton}>
            <Text>Close</Text>
          </Pressable>
          <Presses where="Sheet" />
        </View>
      </Modal>
    </View>
  );
}

function Presses({ where }: { where: string }) {
  const [swiftUI, setSwiftUI] = useState(0);
  const [plain, setPlain] = useState(0);
  const [pressable, setPressable] = useState(0);
  const [offset, setOffset] = useState(0);
  const list = useRef<ScrollViewInstance>(null);
  return (
    <View style={styles.list}>
      <View style={styles.header}>
        <Text style={styles.counter}>
          {where}: default {swiftUI} · plain {plain} · pressable {pressable}
        </Text>
        <Text style={styles.offset}>scroll offset {offset}</Text>
        <Pressable
          onPress={() => list.current?.scrollTo({ y: 0, animated: false })}
          style={styles.reset}>
          <Text>Reset scroll</Text>
        </Pressable>
      </View>
      <ScrollView
        ref={list}
        contentContainerStyle={styles.content}
        onScroll={(e) => setOffset(Math.round(e.nativeEvent.contentOffset.y))}
        scrollEventThrottle={16}>
        <Host matchContents>
          <Button label="Default button" onPress={() => setSwiftUI((n) => n + 1)} />
        </Host>
        <Host matchContents>
          <Button
            label="Plain button"
            modifiers={[buttonStyle('plain')]}
            onPress={() => setPlain((n) => n + 1)}
          />
        </Host>
        <Pressable onPress={() => setPressable((n) => n + 1)} style={styles.pressable}>
          <Text>RN Pressable</Text>
        </Pressable>
        {Array.from({ length: 40 }, (_, i) => (
          <View key={i} style={[styles.row, i % 2 ? styles.rowOdd : styles.rowEven]}>
            <Text style={styles.rowText}>row {i + 1}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 60, backgroundColor: '#fff' },
  sheet: { flex: 1, paddingTop: 16, backgroundColor: '#fff' },
  title: { fontSize: 16, fontWeight: '600', paddingHorizontal: 16, paddingBottom: 8 },
  openButton: { padding: 16, backgroundColor: '#cde' },
  list: { flex: 1 },
  header: { paddingHorizontal: 24, paddingTop: 12, gap: 6, borderBottomWidth: 1, borderColor: '#ccc' },
  reset: { padding: 8, backgroundColor: '#fdd', alignSelf: 'flex-start', borderRadius: 8, marginBottom: 8 },
  content: { padding: 24, gap: 16 },
  counter: { fontSize: 22, fontWeight: '600' },
  offset: { fontSize: 16, color: '#555' },
  pressable: { padding: 12, backgroundColor: '#dfd', alignSelf: 'flex-start', borderRadius: 8 },
  row: { height: 60, justifyContent: 'center', paddingHorizontal: 12 },
  rowEven: { backgroundColor: '#ddd' },
  rowOdd: { backgroundColor: '#eee' },
  rowText: { color: '#666' },
});
