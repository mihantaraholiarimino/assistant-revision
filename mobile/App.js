import { useRef, useState } from 'react';
import { Alert, View, Text, TextInput, Pressable, ScrollView, ActivityIndicator,
  KeyboardAvoidingView, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { File } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { useHistorique } from './historique';
import Quiz from './Quiz';


const API = 'http://192.168.0.143:8000';
const BLEU = '#2447d8';

async function appeler(chemin, options) {
  const r = await fetch(API + chemin, options);
  if (!r.ok) throw new Error('erreur ' + r.status);
  return r.json();
}

// Affiche le gras et les listes, retire les symboles inutiles
function Reponse({ texte }) {
  return texte.replace(/\$|\\(?=[{}])/g, '').split('\n').filter(l => l.trim()).map((ligne, i) => (
    <Text key={i} style={s.texte} selectable>
      {ligne.replace(/^\s*[*-]\s+/, '•  ').replace(/^#+\s*/, '').split('**').map((m, j) => (
        <Text key={j} style={j % 2 ? s.gras : null}>{m}</Text>
      ))}
    </Text>
  ));
}

function pagesCitees(texte) {
  const groupes = texte.match(
    /\b(pages?|pp?\.)\s*\d+(\s*(,|et)\s*((pages?|pp?\.)\s*)?\d+)*/gi
  ) || [];
  return [...new Set(groupes.join(' ').match(/\d+/g) || [])];
}

function Ecran() {
  const [cours, setCours] = useState(null); // { nom, pret }
  const [question, setQuestion] = useState('');
    const { echanges, ajouter, effacer } = useHistorique(cours?.nom);
  const [attente, setAttente] = useState(false);
  const [erreur, setErreur] = useState('');
  const liste = useRef(null);
  const pret = cours?.pret;

  async function choisirCours() {
    try {
      const res = await File.pickFileAsync({ mimeTypes: 'application/pdf' });
      if (res.canceled) return;
      const nom = res.result.name;
      setErreur('');
      // setEchanges([]);
      setCours({ nom, pret: false });
      setAttente(true);
      const donnees = new FormData();
      donnees.append('fichier', res.result);
      await appeler('/cours', { method: 'POST', body: donnees });
      setCours({ nom, pret: true });
    } catch (e) {
      setCours(null);
      setErreur('Impossible de préparer le cours : ' + e.message);
    }
    setAttente(false);
  }

  async function demander() {
    const q = question.trim();
    setErreur('');
    setAttente(true);
    try {
      const d = await appeler('/question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texte: q }),
      });
      ajouter(q, d.reponse, d.extraits);
      setQuestion('');
    } catch (e) {
      setErreur('La question n’a pas pu être envoyée : ' + e.message);
    }
    setAttente(false);
  }

  const bloque = !pret || attente || !question.trim();

  return (
    <SafeAreaView style={s.page}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <View style={s.entete}>
          <Text style={s.titre}>Assistant de révision</Text>
          <Text style={s.sousTitre}>Vos cours, vos réponses, avec les sources</Text>
        </View>

        <View style={s.carteCours}>
          <Text style={s.icone}>{pret ? '✅' : '📄'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.gras} numberOfLines={1}>{cours ? cours.nom : 'Aucun cours'}</Text>
            <Text style={{ color: pret ? '#15803d' : '#6b7280' }}>
              {pret ? 'Cours prêt' : cours ? 'Préparation en cours…' : 'Ajoutez un PDF'}
            </Text>
          </View>
          <Pressable style={s.boutonLeger} onPress={choisirCours} disabled={attente}>
            <Text style={s.lien}>{cours ? 'Changer' : 'Choisir'}</Text>
          </Pressable>
        </View>

         {pret && <Quiz api={API} />}

        <ScrollView
          ref={liste}
          contentContainerStyle={s.liste}
          onContentSizeChange={() => liste.current?.scrollToEnd()}
          keyboardShouldPersistTaps="handled">

          {echanges.length > 0 && (
            <Pressable
              style={{ alignSelf: 'center' }}
              onPress={() => Alert.alert('Effacer l’historique ?', 'Pour ce cours uniquement.', [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Effacer', style: 'destructive', onPress: effacer },
              ])}>
              <Text style={s.lien}>🗑 Effacer l’historique</Text>
            </Pressable>
          )}
          {!echanges.length && !attente && (
            <Text style={s.vide}>
              {pret ? 'Posez votre première question 👇' : 'Commencez par choisir votre cours.'}
            </Text>
          )}
          {echanges.map((e, i) => (
            <View key={i} style={{ gap: 8 }}>
              <View style={s.bulle}><Text style={s.texteBulle}>{e.q}</Text></View>
              <View style={s.carte}>
                <Reponse texte={e.r} />
                <View style={s.sources}>
                  {pagesCitees(e.r).map(p => (
                   <Pressable
                      key={p}
                      onPress={() => Alert.alert('Page ' + p,
                        e.x?.filter(x => String(x.page) === p).map(x => x.texte).join('\n…\n')
                        || 'Extrait non disponible.')}>
                      <Text style={s.badge}>Page {p} 👁</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          ))}
          {attente && <ActivityIndicator size="large" color={BLEU} />}
          {!!erreur && <Text style={s.erreur}>{erreur}</Text>}
        </ScrollView>

        <View style={s.saisie}>
          <TextInput
            style={s.champ}
            placeholder="Votre question…"
            placeholderTextColor="#9ca3af"
            value={question}
            onChangeText={setQuestion}
            editable={pret}
            multiline
          />
          <Pressable style={[s.envoyer, bloque && { opacity: 0.4 }]} onPress={demander} disabled={bloque}>
            <Text style={s.texteBulle}>➤</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Ecran /></SafeAreaProvider>;
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f3f5fb' },
  entete: { backgroundColor: BLEU, padding: 20 },
  titre: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  sousTitre: { color: '#dbe2ff', marginTop: 4 },
  carteCours: { flexDirection: 'row', alignItems: 'center', gap: 12, margin: 14,
    padding: 14, backgroundColor: 'white', borderRadius: 14, elevation: 2 },
  icone: { fontSize: 26 },
  boutonLeger: { backgroundColor: '#e8edff', padding: 10, borderRadius: 10 },
  lien: { color: BLEU, fontWeight: 'bold' },
  liste: { paddingHorizontal: 14, paddingBottom: 14, gap: 16 },
  vide: { textAlign: 'center', color: '#6b7280', marginTop: 40 },
  bulle: { alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: BLEU,
    padding: 12, borderRadius: 16 },
  texteBulle: { color: 'white', fontSize: 16 },
  carte: { backgroundColor: 'white', padding: 16, borderRadius: 16, gap: 8, elevation: 1 },
  texte: { fontSize: 16, lineHeight: 24, color: '#1f2937' },
  gras: { fontWeight: 'bold', color: '#111827' },
  sources: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: { backgroundColor: '#e8edff', color: BLEU, paddingHorizontal: 10,
    paddingVertical: 4, borderRadius: 10, fontSize: 13 },
  erreur: { backgroundColor: '#fee2e2', color: '#b91c1c', padding: 12, borderRadius: 10 },
  saisie: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 12,
    backgroundColor: 'white' },
  champ: { flex: 1, maxHeight: 100, borderWidth: 1, borderColor: '#d1d5db',
    borderRadius: 20, paddingHorizontal: 16, fontSize: 16, color: '#111827' },
  envoyer: { width: 46, height: 46, borderRadius: 23, backgroundColor: BLEU,
    alignItems: 'center', justifyContent: 'center' },
});