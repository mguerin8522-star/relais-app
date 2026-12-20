import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView,
  Share, StyleSheet, Switch, Text, TextInput, View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';
import { ALL_IDS, CATEGORIES, Item } from './src/data';
import { Dossier, Entry, MAX_NOTE, loadDossier, saveEntry, saveLock, saveTrust } from './src/storage';
import { FEATURES, PLANS, Plan, purchase } from './src/premium';
import { scheduleYearlyReminder } from './src/reminder';

const C = { deep: '#1d3b53', deep2: '#2c5577', acc: '#ff6b4a', ok: '#2f8f6b', bg: '#f4f1ec', card: '#ffffff', ink: '#18202b', mute: '#5b6472', line: '#e4dfd7' };
type Tab = 'dossier' | 'resume' | 'premium';

export default function App() {
  return (
    <SafeAreaProvider>
      <Root />
    </SafeAreaProvider>
  );
}

function Root() {
  const [d, setD] = useState<Dossier | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<Tab>('dossier');

  useEffect(() => {
    loadDossier(ALL_IDS).then((x) => { setD(x); if (!x.lock) setUnlocked(true); });
  }, []);

  const unlock = async () => {
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: 'Ouvrir Relais' });
    if (r.success) setUnlocked(true);
  };
  useEffect(() => { if (d?.lock && !unlocked) unlock(); }, [d?.lock]);

  if (!d) return <View style={[s.fill, s.center, { backgroundColor: C.deep }]}><ActivityIndicator color="#fff" /></View>;
  if (!unlocked) {
    return (
      <View style={[s.fill, s.center, { backgroundColor: C.deep, padding: 24 }]}>
        <StatusBar style="light" />
        <Text style={s.h1}>Relais</Text>
        <Text style={[s.sub, { textAlign: 'center' }]}>Votre dossier est verrouillé.</Text>
        <Btn label="Déverrouiller" onPress={unlock} style={{ marginTop: 24 }} />
      </View>
    );
  }

  const update = (id: string, e: Entry) => {
    setD({ ...d, items: { ...d.items, [id]: e } });
    saveEntry(id, e).catch(() => Alert.alert('Erreur', "L'enregistrement a échoué."));
  };

  return (
    <SafeAreaView style={[s.fill, { backgroundColor: C.bg }]} edges={['bottom']}>
      <StatusBar style="light" />
      <View style={s.fill}>
        {tab === 'dossier' && <DossierScreen d={d} setD={setD} update={update} goPremium={() => setTab('premium')} />}
        {tab === 'resume' && <ResumeScreen d={d} goPremium={() => setTab('premium')} />}
        {tab === 'premium' && <PremiumScreen />}
      </View>
      <View style={s.nav}>
        {([['dossier', 'Dossier'], ['resume', 'Résumé'], ['premium', 'Premium']] as [Tab, string][]).map(([k, l]) => (
          <Pressable key={k} onPress={() => setTab(k)} style={s.navBtn} accessibilityRole="tab" accessibilityState={{ selected: tab === k }}>
            <View style={[s.navDot, tab === k && { backgroundColor: C.acc }]} />
            <Text style={[s.navTxt, tab === k && { color: C.acc }]}>{l}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

function DossierScreen({ d, setD, update, goPremium }: {
  d: Dossier; setD: (d: Dossier) => void; update: (id: string, e: Entry) => void; goPremium: () => void;
}) {
  const [open, setOpen] = useState<Set<string>>(new Set(['argent']));
  const [editing, setEditing] = useState<Item | null>(null);
  const [trustOpen, setTrustOpen] = useState(false);
  const done = ALL_IDS.filter((id) => d.items[id]?.done).length;
  const pct = Math.round((done / ALL_IDS.length) * 100);

  const toggleLock = async (on: boolean) => {
    if (on) {
      const ok = (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
      if (!ok) return Alert.alert('Indisponible', "Activez Face ID, Touch ID ou l'empreinte dans les réglages du téléphone.");
    }
    setD({ ...d, lock: on });
    saveLock(on);
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
      <SafeAreaView edges={['top']} style={s.header}>
        <View style={s.row}>
          <View style={s.fill}>
            <Text style={s.h1}>Relais</Text>
            <Text style={s.sub}>Ce que vos proches doivent savoir si vous ne pouvez plus le leur dire.</Text>
          </View>
          <View style={s.pctBox}>
            <Text style={s.pct}>{pct}%</Text>
            <Text style={s.pctLbl}>complet</Text>
          </View>
        </View>
        <View style={[s.bar, { backgroundColor: C.deep2, marginTop: 16 }]}><View style={[s.barIn, { width: `${pct}%`, backgroundColor: C.acc }]} /></View>
        <View style={[s.row, { flexWrap: 'wrap', gap: 10, marginTop: 16 }]}>
          <Pressable style={s.chip} onPress={() => setTrustOpen(true)}>
            <Text style={s.chipTxt}>Personne de confiance : {d.trust || 'à choisir'}</Text>
          </Pressable>
          <Pressable style={[s.chip, { backgroundColor: C.acc }]} onPress={goPremium}>
            <Text style={s.chipTxt}>Accès d'urgence · Premium</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      <View style={s.wrap}>
        {CATEGORIES.map((c) => {
          const n = c.items.filter((i) => d.items[i.id]?.done).length;
          const isOpen = open.has(c.id);
          return (
            <View key={c.id} style={s.cat}>
              <Pressable style={s.catHead} accessibilityRole="button" accessibilityState={{ expanded: isOpen }}
                onPress={() => { const o = new Set(open); isOpen ? o.delete(c.id) : o.add(c.id); setOpen(o); }}>
                <View style={s.ico}><Text style={s.icoTxt}>{c.name[0]}</Text></View>
                <View style={s.fill}>
                  <Text style={s.h3}>{c.name}</Text>
                  <View style={s.bar}><View style={[s.barIn, { width: `${(n / c.items.length) * 100}%` }]} /></View>
                </View>
                <Text style={s.cnt}>{n}/{c.items.length}</Text>
              </Pressable>
              {isOpen && c.items.map((i) => {
                const e = d.items[i.id];
                return (
                  <View key={i.id} style={s.item}>
                    <Pressable onPress={() => update(i.id, { note: e?.note ?? '', done: !e?.done })}
                      style={[s.ck, e?.done && s.ckOn]} accessibilityRole="checkbox" accessibilityState={{ checked: !!e?.done }} accessibilityLabel={i.title}>
                      {e?.done && <Text style={s.ckTxt}>✓</Text>}
                    </Pressable>
                    <Pressable style={s.fill} onPress={() => setEditing(i)}>
                      <Text style={s.itTitle}>{i.title}</Text>
                      <Text style={[s.itHint, !!e?.note && { color: C.ink }]}>{e?.note || i.hint}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          );
        })}

        <View style={[s.cat, s.settings]}>
          <View style={s.fill}><Text style={s.itTitle}>Verrouiller avec Face ID / empreinte</Text><Text style={s.itHint}>Demandé à chaque ouverture.</Text></View>
          <Switch value={d.lock} onValueChange={toggleLock} trackColor={{ true: C.ok }} />
        </View>
        <Pressable style={[s.cat, s.settings]} onPress={async () => {
          const ok = await scheduleYearlyReminder();
          Alert.alert(ok ? 'Rappel programmé' : 'Notifications refusées', ok ? 'Relais vous rappellera dans un an de relire votre dossier.' : 'Autorisez les notifications dans les réglages.');
        }}>
          <View style={s.fill}><Text style={s.itTitle}>Rappel annuel de mise à jour</Text><Text style={s.itHint}>Une notification dans un an.</Text></View>
          <Text style={[s.cnt, { color: C.acc }]}>Activer</Text>
        </Pressable>
        <Text style={s.foot}>Vos notes restent sur ce téléphone, chiffrées par le trousseau du système. Rien n'est envoyé sur internet.</Text>
      </View>

      <EditSheet item={editing} entry={editing ? d.items[editing.id] : undefined} onClose={() => setEditing(null)}
        onSave={(note) => { if (editing) update(editing.id, { note, done: note ? true : !!d.items[editing.id]?.done }); setEditing(null); }} />
      <TrustSheet visible={trustOpen} value={d.trust} onClose={() => setTrustOpen(false)}
        onSave={(t) => { setD({ ...d, trust: t }); saveTrust(t); setTrustOpen(false); }} />
    </ScrollView>
  );
}

function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.backdrop}>
        <Pressable style={s.fill} onPress={onClose} accessibilityLabel="Fermer" />
        <SafeAreaView edges={['bottom']} style={s.sheet}>{children}</SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function EditSheet({ item, entry, onClose, onSave }: { item: Item | null; entry?: Entry; onClose: () => void; onSave: (n: string) => void }) {
  const [note, setNote] = useState('');
  useEffect(() => { setNote(entry?.note ?? ''); }, [item]);
  return (
    <Sheet visible={!!item} onClose={onClose}>
      <Text style={s.h2}>{item?.title}</Text>
      <Text style={s.itHint}>{item?.hint}</Text>
      <Text style={s.warn}>N'écrivez jamais un mot de passe ou un code. Notez seulement où il se trouve.</Text>
      <TextInput style={[s.input, { minHeight: 130, textAlignVertical: 'top' }]} multiline value={note} onChangeText={setNote}
        maxLength={MAX_NOTE} placeholder="Où le trouver, qui contacter, numéro de contrat…" placeholderTextColor={C.mute} autoFocus />
      <View style={[s.row, { gap: 10, marginTop: 14 }]}>
        <Btn label="Enregistrer" onPress={() => onSave(note.trim())} />
        <Btn label="Annuler" secondary onPress={onClose} />
      </View>
    </Sheet>
  );
}

function TrustSheet({ visible, value, onClose, onSave }: { visible: boolean; value: string; onClose: () => void; onSave: (t: string) => void }) {
  const [t, setT] = useState(value);
  useEffect(() => { if (visible) setT(value); }, [visible]);
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text style={s.h2}>Personne de confiance</Text>
      <Text style={[s.itHint, { marginBottom: 12 }]}>La personne qui ouvrira ce dossier en premier.</Text>
      <TextInput style={s.input} value={t} onChangeText={setT} placeholder="Prénom et nom" placeholderTextColor={C.mute} autoFocus />
      <View style={[s.row, { gap: 10, marginTop: 14 }]}>
        <Btn label="Enregistrer" onPress={() => onSave(t.trim())} />
        <Btn label="Annuler" secondary onPress={onClose} />
      </View>
    </Sheet>
  );
}

function summary(d: Dossier) {
  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  let out = `DOSSIER RELAIS — mis à jour le ${date}\nPersonne de confiance : ${d.trust || '(à désigner)'}\nEn cas d'urgence vitale : 15 (SAMU) ou 112.\n`;
  for (const c of CATEGORIES) {
    const rows = c.items.filter((i) => d.items[i.id]?.note);
    if (rows.length) out += `\n${c.name.toUpperCase()}\n` + rows.map((i) => `• ${i.title} : ${d.items[i.id].note}`).join('\n') + '\n';
  }
  const miss = ALL_IDS.filter((id) => !d.items[id]?.note).length;
  if (miss) out += `\n(${miss} rubrique${miss > 1 ? 's' : ''} encore vide${miss > 1 ? 's' : ''})`;
  return out;
}

function ResumeScreen({ d, goPremium }: { d: Dossier; goPremium: () => void }) {
  const text = useMemo(() => summary(d), [d]);
  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <SafeAreaView edges={['top']}>
        <Text style={[s.h2, { fontSize: 32, marginTop: 12 }]}>Résumé à transmettre</Text>
        <Text style={[s.itHint, { fontSize: 16, marginVertical: 10 }]}>Envoyez-le à votre personne de confiance ou rangez-le chez le notaire.</Text>
      </SafeAreaView>
      <View style={[s.cat, { padding: 16 }]}><Text selectable style={{ fontSize: 15, lineHeight: 22, color: C.ink }}>{text}</Text></View>
      <View style={[s.row, { gap: 10, flexWrap: 'wrap' }]}>
        <Btn label="Partager" onPress={() => Share.share({ message: text })} />
        <Btn label="Export PDF · Premium" secondary onPress={goPremium} />
      </View>
    </ScrollView>
  );
}

function PremiumScreen() {
  const [plan, setPlan] = useState<Plan>('yearly');
  const buy = async () => {
    const ok = await purchase(plan);
    Alert.alert(ok ? 'Merci !' : 'Bientôt disponible', ok ? 'Premium est activé.' : "Le paiement n'est pas encore branché dans cette version de test.");
  };
  return (
    <ScrollView contentContainerStyle={s.wrap}>
      <SafeAreaView edges={['top']}>
        <Text style={[s.h2, { fontSize: 32, marginTop: 12 }]}>Relais Premium</Text>
        <Text style={[s.itHint, { fontSize: 16, marginVertical: 10 }]}>Le dossier reste gratuit. On paie pour qu'il arrive au bon moment, entre les bonnes mains.</Text>
      </SafeAreaView>
      <View style={[s.cat, { padding: 16 }]}>
        {FEATURES.map((f) => <Text key={f} style={s.feat}>✓  {f}</Text>)}
      </View>
      {PLANS.map((p) => (
        <Pressable key={p.id} onPress={() => setPlan(p.id)} accessibilityRole="radio" accessibilityState={{ selected: plan === p.id }}
          style={[s.cat, s.plan, plan === p.id && { borderColor: C.acc, borderWidth: 2 }]}>
          <View style={s.fill}><Text style={s.itTitle}>{p.name}</Text><Text style={s.itHint}>{p.detail}</Text></View>
          <Text style={[s.itTitle, { fontSize: 17 }]}>{p.price}</Text>
        </Pressable>
      ))}
      <Btn label="Continuer" onPress={buy} style={{ marginTop: 6 }} />
      <Text style={s.foot}>Abonnement renouvelé automatiquement, résiliable à tout moment dans les réglages de votre store.</Text>
    </ScrollView>
  );
}

function Btn({ label, onPress, secondary, style }: { label: string; onPress: () => void; secondary?: boolean; style?: object }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.btn, secondary && s.btnSec, pressed && { opacity: 0.8 }, style]}>
      <Text style={[s.btnTxt, secondary && { color: C.ink }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { padding: 16 },
  header: { backgroundColor: C.deep, paddingHorizontal: 16, paddingBottom: 24, paddingTop: 12 },
  h1: { color: '#fff', fontSize: 42, fontWeight: '700', fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }) },
  h2: { color: C.ink, fontSize: 24, fontWeight: '700', fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }) },
  h3: { color: C.ink, fontSize: 18, fontWeight: '600' },
  sub: { color: '#cfe0ee', fontSize: 16, marginTop: 6, lineHeight: 22 },
  pctBox: { width: 96, height: 96, borderRadius: 48, borderWidth: 8, borderColor: C.acc, alignItems: 'center', justifyContent: 'center', marginLeft: 12 },
  pct: { color: '#fff', fontSize: 24, fontWeight: '800' },
  pctLbl: { color: '#cfe0ee', fontSize: 12 },
  chip: { backgroundColor: C.deep2, borderRadius: 99, paddingVertical: 12, paddingHorizontal: 16 },
  chipTxt: { color: '#fff', fontSize: 15 },
  cat: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.line, marginBottom: 12, overflow: 'hidden' },
  catHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, minHeight: 64 },
  ico: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#e8eff6', alignItems: 'center', justifyContent: 'center' },
  icoTxt: { color: C.deep2, fontSize: 20, fontWeight: '700' },
  bar: { height: 6, borderRadius: 9, backgroundColor: C.line, marginTop: 7, overflow: 'hidden' },
  barIn: { height: '100%', backgroundColor: C.ok, borderRadius: 9 },
  cnt: { color: C.mute, fontWeight: '600', fontSize: 15 },
  item: { flexDirection: 'row', gap: 12, padding: 14, borderTopWidth: 1, borderTopColor: C.line, alignItems: 'flex-start' },
  ck: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  ckOn: { backgroundColor: C.ok, borderColor: C.ok },
  ckTxt: { color: '#fff', fontSize: 20, fontWeight: '800' },
  itTitle: { color: C.ink, fontSize: 16, fontWeight: '600' },
  itHint: { color: C.mute, fontSize: 14, marginTop: 2, lineHeight: 20 },
  settings: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  foot: { color: C.mute, fontSize: 13, marginTop: 8, lineHeight: 19 },
  nav: { flexDirection: 'row', backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.line },
  navBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, minHeight: 56, gap: 4 },
  navDot: { width: 22, height: 4, borderRadius: 2, backgroundColor: 'transparent' },
  navTxt: { color: C.mute, fontWeight: '600', fontSize: 14 },
  backdrop: { flex: 1, backgroundColor: 'rgba(10,15,25,0.55)' },
  sheet: { backgroundColor: C.card, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 20 },
  warn: { backgroundColor: '#fff1ec', borderRadius: 12, padding: 10, fontSize: 14, color: C.ink, marginVertical: 12 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, fontSize: 16, color: C.ink, backgroundColor: C.bg },
  btn: { backgroundColor: C.acc, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center' },
  btnSec: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.line },
  btnTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  feat: { color: C.ink, fontSize: 15, lineHeight: 22, marginVertical: 4 },
  plan: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
});
