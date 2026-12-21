import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';

/**
 * Props: userId and fetchOrders(userId), which resolves to an array of orders.
 * The request generation prevents responses for an old user or an older refresh
 * from overwriting the latest visible list.
 */
export default function OrderList({ userId, fetchOrders }) {
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setOrders([]);
    setError('');
    setLoading(true);
    Promise.resolve()
      .then(() => fetchOrders(userId))
      .then((result) => {
        if (active) setOrders(Array.isArray(result) ? result : []);
      })
      .catch((requestError) => {
        if (active) setError(requestError?.message || 'Orders could not be loaded.');
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      });
    return () => { active = false; };
  }, [userId, fetchOrders, reloadKey]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setReloadKey((key) => key + 1);
  }, []);

  const visibleOrders = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return orders;
    return orders.filter((order) => String(order?.name ?? order?.title ?? order?.id ?? '').toLocaleLowerCase().includes(needle));
  }, [orders, query]);

  const renderOrder = ({ item }) => (
    <View style={styles.row}>
      <View style={styles.orderCopy}>
        <Text style={styles.orderName}>{item?.name || item?.title || `Order ${item?.id}`}</Text>
        <Text style={styles.orderMeta}>{item?.status || 'Status unavailable'}</Text>
      </View>
      <Text style={styles.orderTotal}>{typeof item?.total === 'number' ? `$${item.total.toFixed(2)}` : ''}</Text>
    </View>
  );

  if (loading && !refreshing && orders.length === 0) {
    return <View style={styles.state}><ActivityIndicator color="#18794E" /><Text style={styles.stateText}>Loading orders…</Text></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Your orders</Text>
      <TextInput value={query} onChangeText={setQuery} placeholder="Search orders" style={styles.search} accessibilityLabel="Search orders" />
      {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text><Text onPress={refresh} style={styles.retry}>Retry</Text></View> : null}
      {!error && visibleOrders.length === 0 ? <Text style={styles.empty}>{orders.length ? 'No matching orders.' : 'No orders yet.'}</Text> : null}
      <FlatList
        data={visibleOrders}
        keyExtractor={(item, index) => String(item?.id ?? `missing-order-${index}`)}
        renderItem={renderOrder}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#18794E" />}
        contentContainerStyle={visibleOrders.length ? styles.list : styles.listEmpty}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F8F3', padding: 18 }, heading: { color: '#20372A', fontSize: 24, fontWeight: '800', marginBottom: 14 }, search: { backgroundColor: '#FFF', borderColor: '#E4EBE3', borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, height: 46, marginBottom: 12 }, list: { paddingBottom: 20 }, listEmpty: { flexGrow: 1 }, row: { backgroundColor: '#FFF', borderRadius: 13, padding: 15, marginBottom: 9, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, orderCopy: { flex: 1 }, orderName: { color: '#26382D', fontSize: 15, fontWeight: '700' }, orderMeta: { color: '#829087', marginTop: 5, fontSize: 12 }, orderTotal: { color: '#18794E', fontWeight: '800', marginLeft: 12 }, state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 }, stateText: { color: '#718076' }, empty: { color: '#718076', textAlign: 'center', padding: 22 }, errorBox: { backgroundColor: '#FFF0ED', borderRadius: 12, padding: 13, marginBottom: 10 }, errorText: { color: '#91473D' }, retry: { color: '#18794E', fontWeight: '700', marginTop: 8 },
});
