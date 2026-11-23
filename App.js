
import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView
} from 'react-native';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.logo}>LIFE AI</Text>
        <Text style={styles.subtitle}>
          Your Personal AI Assistant
        </Text>

        <View style={styles.welcome}>
          <Text style={styles.title}>
            Hello! 👋
          </Text>
          <Text style={styles.description}>
            How can I help you today?
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            ✨ Your AI Assistant
          </Text>
          <Text style={styles.cardText}>
            Ask questions, explore ideas and
            make your life easier.
          </Text>
        </View>

        <View style={styles.features}>
          <Text style={styles.sectionTitle}>
            Explore LIFE AI
          </Text>

          {['💬 Smart Chat', '🔍 AI Search', '✍️ Writing Assistant', '🌍 Daily Life Tools'].map(
            (item) => (
              <TouchableOpacity key={item} style={styles.feature}>
                <Text style={styles.featureText}>{item}</Text>
              </TouchableOpacity>
            )
          )}
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ask LIFE AI anything..."
            placeholderTextColor="#888"
          />
          <TouchableOpacity style={styles.send}>
            <Text style={styles.sendText}>➤</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          Powered by LIFE AI
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090D18'
  },
  content: {
    padding: 22,
    paddingTop: 35
  },
  logo: {
    color: '#8B7CFF',
    fontSize: 32,
    fontWeight: 'bold'
  },
  subtitle: {
    color: '#999',
    fontSize: 14,
    marginTop: 5
  },
  welcome: {
    marginTop: 45,
    marginBottom: 25
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold'
  },
  description: {
    color: '#AAA',
    fontSize: 16,
    marginTop: 8
  },
  card: {
    backgroundColor: '#171D32',
    padding: 22,
    borderRadius: 18,
    marginBottom: 30
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold'
  },
  cardText: {
    color: '#AAA',
    marginTop: 12,
    lineHeight: 23
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15
  },
  features: {
    marginBottom: 25
  },
  feature: {
    backgroundColor: '#171D32',
    padding: 18,
    borderRadius: 14,
    marginBottom: 12
  },
  featureText: {
    color: '#FFFFFF',
    fontSize: 16
  },
  inputContainer: {
    flexDirection: 'row',
    backgroundColor: '#171D32',
    borderRadius: 15,
    padding: 6,
    alignItems: 'center'
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    padding: 12,
    fontSize: 14
  },
  send: {
    backgroundColor: '#7565F5',
    padding: 13,
    borderRadius: 12
  },
  sendText: {
    color: '#FFFFFF',
    fontSize: 18
  },
  footer: {
    color: '#666',
    textAlign: 'center',
    marginTop: 30,
    marginBottom: 20
  }
});
