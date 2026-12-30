import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const INITIAL_FLIGHTS = [
  { id: 'FH-101', airline: 'Biman Bangladesh', from: 'DAC', to: 'DXB', depart: '08:30', arrive: '12:15', price: 42500, seats: 6 },
  { id: 'FH-204', airline: 'US-Bangla Airlines', from: 'CGP', to: 'DOH', depart: '14:10', arrive: '17:50', price: 46800, seats: 4 },
  { id: 'FH-309', airline: 'Emirates', from: 'DAC', to: 'DXB', depart: '21:45', arrive: '01:20', price: 68900, seats: 9 },
  { id: 'FH-412', airline: 'Qatar Airways', from: 'DAC', to: 'DOH', depart: '03:15', arrive: '06:30', price: 64200, seats: 5 },
  { id: 'FH-518', airline: 'Novoair', from: 'DAC', to: 'CXB', depart: '10:00', arrive: '11:10', price: 6900, seats: 12 },
];

export default function App() {
  const [query, setQuery] = useState('');
  const [cabin, setCabin] = useState('Economy');
  const [passengers, setPassengers] = useState(1);
  const [selectedId, setSelectedId] = useState(INITIAL_FLIGHTS[0].id);
  const [quoteText, setQuoteText] = useState('');

  const multiplier = cabin === 'Business' ? 2.4 : cabin === 'Premium' ? 1.5 : 1;

  const filteredFlights = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? INITIAL_FLIGHTS.filter(
          (f) =>
            f.airline.toLowerCase().includes(q) ||
            f.from.toLowerCase().includes(q) ||
            f.to.toLowerCase().includes(q) ||
            f.id.toLowerCase().includes(q)
        )
      : INITIAL_FLIGHTS;
    return [...list].sort((a, b) => a.price - b.price);
  }, [query]);

  const selectedFlight =
    INITIAL_FLIGHTS.find((f) => f.id === selectedId) || filteredFlights[0] || INITIAL_FLIGHTS[0];

  const unitFare = Math.round(selectedFlight.price * multiplier);
  const tax = Math.round(unitFare * passengers * 0.12);
  const totalFare = unitFare * passengers + tax;

  const handleGenerateQuote = () => {
    const summary =
      `Flight Hub Quote\n` +
      `Flight: ${selectedFlight.id} (${selectedFlight.airline})\n` +
      `Route: ${selectedFlight.from} -> ${selectedFlight.to} (${selectedFlight.depart} - ${selectedFlight.arrive})\n` +
      `Cabin: ${cabin} | Passengers: ${passengers}\n` +
      `Subtotal: BDT ${(unitFare * passengers).toLocaleString()} | Tax: BDT ${tax.toLocaleString()}\n` +
      `Total: BDT ${totalFare.toLocaleString()}`;
    setQuoteText(summary);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Flight Hub</Text>
        <Text style={styles.subtitle}>Live flight price comparison & quote generator</Text>

        <TextInput
          style={styles.input}
          placeholder="Search route or airline (e.g. DAC, DXB, Emirates)"
          placeholderTextColor="#64748b"
          value={query}
          onChangeText={setQuery}
        />

        <View style={styles.row}>
          {['Economy', 'Premium', 'Business'].map((tier) => (
            <TouchableOpacity
              key={tier}
              style={[styles.chip, cabin === tier && styles.chipActive]}
              onPress={() => setCabin(tier)}
            >
              <Text style={[styles.chipText, cabin === tier && styles.chipTextActive]}>{tier}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.paxRow}>
          <Text style={styles.label}>Passengers: {passengers}</Text>
          <View style={styles.row}>
            <TouchableOpacity
              style={styles.paxBtn}
              onPress={() => setPassengers((p) => Math.max(1, p - 1))}
            >
              <Text style={styles.paxBtnText}>-</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.paxBtn}
              onPress={() => setPassengers((p) => Math.min(9, p + 1))}
            >
              <Text style={styles.paxBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Available Flights (Cheapest First)</Text>
        {filteredFlights.map((flight) => {
          const isSelected = flight.id === selectedFlight.id;
          const fare = Math.round(flight.price * multiplier);
          return (
            <TouchableOpacity
              key={flight.id}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => setSelectedId(flight.id)}
            >
              <View style={styles.cardTop}>
                <Text style={styles.airline}>{flight.airline}</Text>
                <Text style={styles.price}>BDT {fare.toLocaleString()}</Text>
              </View>
              <Text style={styles.meta}>
                {flight.from} → {flight.to} | {flight.depart} - {flight.arrive} | {flight.seats} seats left
              </Text>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity style={styles.quoteBtn} onPress={handleGenerateQuote}>
          <Text style={styles.quoteBtnText}>Generate Quote (Total: BDT {totalFare.toLocaleString()})</Text>
        </TouchableOpacity>

        {quoteText ? (
          <View style={styles.quoteBox}>
            <Text style={styles.quoteTitle}>Generated Quote</Text>
            <Text style={styles.quoteBody}>{quoteText}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f172a' },
  container: { padding: 16, gap: 12 },
  title: { fontSize: 28, fontWeight: '700', color: '#f8fafc' },
  subtitle: { fontSize: 14, color: '#94a3b8', marginBottom: 4 },
  input: {
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  row: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  chipActive: { backgroundColor: '#0284c7', borderColor: '#38bdf8' },
  chipText: { color: '#cbd5e1', fontWeight: '600' },
  chipTextActive: { color: '#ffffff' },
  paxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 10,
  },
  label: { color: '#f8fafc', fontSize: 15, fontWeight: '600' },
  paxBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  paxBtnText: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  sectionTitle: { color: '#e2e8f0', fontSize: 16, fontWeight: '700', marginTop: 4 },
  card: {
    backgroundColor: '#1e293b',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    gap: 6,
  },
  cardSelected: { borderColor: '#38bdf8', backgroundColor: '#0c4a6e' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  airline: { color: '#f8fafc', fontSize: 16, fontWeight: '700' },
  price: { color: '#38bdf8', fontSize: 16, fontWeight: '700' },
  meta: { color: '#cbd5e1', fontSize: 13 },
  quoteBtn: {
    backgroundColor: '#16a34a',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  quoteBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  quoteBox: {
    backgroundColor: '#111827',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#22c55e',
    gap: 6,
  },
  quoteTitle: { color: '#4ade80', fontWeight: '700', fontSize: 15 },
  quoteBody: { color: '#e2e8f0', fontSize: 13, lineHeight: 20 },
});
