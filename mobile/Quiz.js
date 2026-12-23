import { useState } from 'react';
import { Text, Pressable, Modal, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetch } from 'expo/fetch';

export default function Quiz({ api }) {
  const [ouvert, setOuvert] = useState(false);
  const [questions, setQuestions] = useState(null);
  const [n, setN] = useState(0);
  const [choix, setChoix] = useState(null);
  const [score, setScore] = useState(0);
  const [erreur, setErreur] = useState('');
  const [ratees, setRatees] = useState([]);

  function revoir() {
    setQuestions(ratees); setRatees([]);
    setN(0); setChoix(null); setScore(0);
  }

  async function demarrer() {
    setRatees([]);
    setOuvert(true); setQuestions(null); setN(0);
    setChoix(null); setScore(0); setErreur('');
    try {
      const r = await fetch(api + '/quiz');
      if (!r.ok) throw new Error('erreur ' + r.status);
      setQuestions((await r.json()).questions);
    } catch (e) {
      setErreur('Quiz impossible : ' + e.message);
    }
  }

  const q = questions?.[n];
  const bouton = (fond) => ({ backgroundColor: fond, padding: 14, borderRadius: 12 });

    function repondre(i) {
        setChoix(i);
        if (i === q.bonne) setScore(score + 1);
        else setRatees([...ratees, q]);
    }

  return (
    <>
      <Pressable style={[bouton('#e8edff'), { marginHorizontal: 14, marginBottom: 10 }]} onPress={demarrer}>
        <Text style={{ color: '#2447d8', fontWeight: 'bold', textAlign: 'center' }}>📝 Faire un quiz</Text>
      </Pressable>

      <Modal visible={ouvert} animationType="slide" onRequestClose={() => setOuvert(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f5fb' }}>
            {questions && !q && ratees.length > 0 && (
              <Pressable style={bouton('#2447d8')} onPress={revoir}>
                <Text style={{ color: 'white', textAlign: 'center' }}>
                  🔁 Revoir mes erreurs ({ratees.length})
                </Text>
              </Pressable>
            )}
          <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
            <Pressable onPress={() => setOuvert(false)}>
              <Text style={{ color: '#2447d8' }}>✕ Fermer</Text>
            </Pressable>
            {!questions && !erreur && <ActivityIndicator size="large" color="#2447d8" />}
            {!!erreur && <Text style={{ color: '#b91c1c' }}>{erreur}</Text>}
            {q && (
              <>
                <Text style={{ color: '#6b7280' }}>Question {n + 1} / {questions.length}</Text>
                <Text style={{ fontSize: 19, fontWeight: 'bold', color: '#111827' }}>{q.question}</Text>
                {q.choix.map((c, i) => (
                  <Pressable key={i} disabled={choix !== null} onPress={() => repondre(i)}
                    style={bouton(choix === null ? 'white' : i === q.bonne ? '#bbf7d0' : i === choix ? '#fecaca' : 'white')}>
                    <Text style={{ fontSize: 16, color: '#111827' }}>{c}</Text>
                  </Pressable>
                ))}
                {choix !== null && (
                  <>
                    <Text style={{ color: '#374151', fontSize: 15 }}>💡 {q.explication}</Text>
                    <Text style={{ color: '#6b7280' }}>Source : page {q.page}</Text>
                    <Pressable style={bouton('#2447d8')} onPress={() => { setN(n + 1); setChoix(null); }}>
                      <Text style={{ color: 'white', textAlign: 'center' }}>Suivant</Text>
                    </Pressable>
                  </>
                )}
              </>
            )}
            {questions && !q && (
              <Text style={{ fontSize: 24, textAlign: 'center', color: '#111827' }}>
                🎯 Score : {score} / {questions.length}
              </Text>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}