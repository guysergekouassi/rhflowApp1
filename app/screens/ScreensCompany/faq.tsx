import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Button, Card, RadioButton } from "react-native-paper";
import { COLORS } from '../../constants/colors';

const RHQuestions = () => {
  const router = useRouter();
  const questions = [
    {
      id: 1,
      text: "Comment évaluez-vous l'environnement de travail ?",
      options: ["Excellent", "Bon", "Moyen", "Mauvais"],
    },
    {
      id: 2,
      text: "Êtes-vous satisfait(e) des opportunités de formation ?",
      options: ["Oui", "Non"],
    },
    {
      id: 3,
      text: "Comment évaluez-vous la communication interne ?",
      options: ["Très bonne", "Bonne", "Médiocre", "Très mauvaise"],
    },
    {
      id: 4,
      text: "Recommanderiez-vous cette entreprise à un ami ?",
      options: ["Oui", "Non"],
    },
  ];

  const [responses, setResponses] = useState<{ [key: number]: string }>({});

  const handleSelect = (questionId: number, option: string) => {
    setResponses({ ...responses, [questionId]: option });
  };

  const handleSubmit = () => {
    console.log("Réponses soumises :", responses);
    alert("Merci d'avoir répondu au questionnaire !");
    router.push("./help");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
      <TouchableOpacity onPress={() => router.push('/screens/ScreensCompany/help')}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Questionnaire RH</Text>
        <View style={{ width: 24 }} />
      </View>
      <ScrollView style={styles.content}>
        {questions.map((question) => (
          <Card key={question.id} style={styles.card}>
            <Card.Content>
              <Text style={styles.questionText}>{question.text}</Text>
              <RadioButton.Group
                onValueChange={(value) => handleSelect(question.id, value)}
                value={responses[question.id] || ""}
              >
                {question.options.map((option) => (
                  <View key={option} style={styles.optionContainer}>
                    <RadioButton value={option} />
                    <Text style={styles.optionText}>{option}</Text>
                  </View>
                ))}
              </RadioButton.Group>
            </Card.Content>
          </Card>
        ))}
        <Button mode="contained" onPress={handleSubmit} style={styles.button}>
          Soumettre
        </Button>
        <Text></Text>
        <Text></Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BLEU_SOFT,
    paddingTop: 40, // Ajout d'un padding pour éviter le notch/status bar
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 0, // On retire le padding top ici pour éviter un double espace
    backgroundColor: COLORS.BLEU_SOFT,
  },
  titleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
  },
  card: {
    marginBottom: 20,
    padding: 10,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    elevation: 3,
  },
  questionText: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  optionContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 5,
  },
  optionText: {
    fontSize: 14,
  },
  button: {
    marginTop: 20,
    backgroundColor: COLORS.ORANGE,
  },
});

export default RHQuestions;