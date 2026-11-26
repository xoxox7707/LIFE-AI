import React, { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadCloudConversations, syncCloudConversations, supabaseConfigured } from './utils/supabase';
import * as Sentry from '@sentry/react-native';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  Linking,
  Share,
  Modal,
} from 'react-native';

Sentry.init({
  dsn: 'https://0da1f293de24b09c8cad71b0080705c6@o4512483760603136.ingest.de.sentry.io/4512483798351952',
  sendDefaultPii: false,
  tracesSampleRate: 0.1,
});

const CONVERSATIONS_KEY = '@life-ai/conversations-v1';
const PROVIDER_KEY = '@life-ai/provider-v1';
const CHAT_API_URL = 'https://life-ai-server.floot.app/_api/chat';

const C = {
  bg: '#080B14',
  panel: '#111827',
  panel2: '#171F32',
  line: '#263149',
  text: '#F7F8FC',
  muted: '#929CB2',
  purple: '#8B7CFF',
  cyan: '#5DD6D1',
};

const copy = {
  en: {
    tagline: 'Your world, intelligently connected',
    greeting: 'Good day 👋',
    intro: 'What would you like to do today?',
    assistant: 'Your personal assistant',
    assistantDesc: 'Think, create, discover and get things done — all in one place.',
    shortcuts: 'Explore LIFE AI',
    chat: 'AI Chat',
    search: 'Smart Search',
    writing: 'Writing Studio',
    tools: 'Daily Tools',
    history: 'History',
    settings: 'Settings',
    ask: 'Message LIFE AI…',
    send: 'Send',
    home: 'Home',
    coming: 'This space is ready for the next feature.',
    chatWelcome: 'Hello! I’m LIFE AI. What can I help you with?',
    chatNote: 'Choose Gemini or ChatGPT in Settings to get started.',
    emptyHistory: 'Your conversations will appear here.',
    language: 'Language',
    english: 'English',
    arabic: 'العربية',
    version: 'Version 0.1.0 • Preview',
    images: 'Images', library: 'Library', customize: 'Customize', projects: 'Projects', remote: 'Remote control', explore: 'Explore',
    newChat: 'New chat',
    savedConversations: 'Saved conversations',
    noConversations: 'No saved conversations yet.',
    searchHint: 'Search the web for anything…',
    searchAction: 'Search the web',
    writingHint: 'Write your text here…',
    shareText: 'Share text',
    toolsTitle: 'Useful tools',
    calculator: 'Quick calculator',
    calculatorHint: 'Example: 125 * 4 + 20',
    calculate: 'Calculate',
    result: 'Result',
    aiProvider: 'AI provider',
    providerHelp: 'Choose which AI service answers your messages.',
    gemini: 'Google Gemini',
    chatgpt: 'ChatGPT',
    sending: 'Thinking…',
    chatError: 'Could not get a reply. Please try again.',
  },
  ar: {
    tagline: 'عالمك، متصل بذكاء',
    greeting: 'أهلاً بك 👋',
    intro: 'ماذا تريد أن تنجز اليوم؟',
    assistant: 'مساعدك الشخصي',
    assistantDesc: 'فكّر، ابتكر، اكتشف وأنجز — كل ذلك في مكان واحد.',
    shortcuts: 'اكتشف LIFE AI',
    chat: 'محادثة ذكية',
    search: 'بحث ذكي',
    writing: 'استوديو الكتابة',
    tools: 'أدوات يومية',
    history: 'السجل',
    settings: 'الإعدادات',
    ask: 'اكتب رسالتك إلى LIFE AI…',
    send: 'إرسال',
    home: 'الرئيسية',
    coming: 'هذه المساحة جاهزة لإضافة الميزة القادمة.',
    chatWelcome: 'مرحباً! أنا LIFE AI. كيف أستطيع مساعدتك؟',
    chatNote: 'اختر Gemini أو ChatGPT من الإعدادات لبدء المحادثة.',
    emptyHistory: 'ستظهر محادثاتك هنا.',
    language: 'اللغة',
    english: 'English',
    arabic: 'العربية',
    version: 'الإصدار 0.1.0 • معاينة',
    images: 'الصور', library: 'المكتبة', customize: 'التخصيص', projects: 'المشروعات', remote: 'التحكم عن بُعد', explore: 'استكشاف',
    newChat: 'محادثة جديدة',
    savedConversations: 'المحادثات المحفوظة',
    noConversations: 'لا توجد محادثات محفوظة حتى الآن.',
    searchHint: 'ابحث في الويب عن أي شيء…',
    searchAction: 'ابدأ البحث',
    writingHint: 'اكتب نصك هنا…',
    shareText: 'مشاركة النص',
    toolsTitle: 'أدوات مفيدة',
    calculator: 'آلة حاسبة سريعة',
    calculatorHint: 'مثال: 125 * 4 + 20',
    calculate: 'احسب',
    result: 'النتيجة',
    aiProvider: 'مزوّد الذكاء الاصطناعي',
    providerHelp: 'اختر الخدمة التي ترد على رسائلك.',
    gemini: 'جوجل Gemini',
    chatgpt: 'ChatGPT',
    sending: 'جارٍ التفكير…',
    chatError: 'تعذر الحصول على رد. حاول مرة أخرى.',
  },
};

const features = [
  { id: 'chat', icon: '✦', color: C.purple },
  { id: 'search', icon: '⌕', color: C.cyan },
  { id: 'writing', icon: '✎', color: '#F4B860' },
  { id: 'tools', icon: '⌘', color: '#79A9FF' },
];

function App() {
  const [lang, setLang] = useState('en');
  const [screen, setScreen] = useState('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [storageReady, setStorageReady] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [provider, setProvider] = useState('gemini');
  const [providerReady, setProviderReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const activeConversation = conversations.find((item) => item.id === activeConversationId);
  const messages = activeConversation ? activeConversation.messages : [];

  useEffect(() => {
    let mounted = true;
    const restoreConversations = async () => {
      let local = [];
      try {
        const saved = await AsyncStorage.getItem(CONVERSATIONS_KEY);
        const parsed = saved ? JSON.parse(saved) : [];
        if (Array.isArray(parsed)) local = parsed;
      } catch (error) {
        Sentry.captureException(error);
      }

      let cloud = [];
      if (supabaseConfigured) {
        try {
          cloud = await loadCloudConversations();
        } catch (error) {
          // Local history remains available when anonymous sign-in or network is unavailable.
          Sentry.captureException(error);
        }
      }

      if (!mounted) return;
      const merged = new Map();
      [...cloud, ...local].forEach((conversation) => {
        const previous = merged.get(String(conversation.id));
        if (!previous) {
          merged.set(String(conversation.id), conversation);
          return;
        }
        const messages = new Map();
        [...(previous.messages || []), ...(conversation.messages || [])].forEach((message) => {
          messages.set(String(message.id), message);
        });
        merged.set(String(conversation.id), {
          ...previous,
          ...conversation,
          messages: [...messages.values()].sort((a, b) => a.createdAt - b.createdAt),
          updatedAt: Math.max(previous.updatedAt || 0, conversation.updatedAt || 0),
        });
      });
      const restored = [...merged.values()].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      setConversations(restored);
      if (restored.length) setActiveConversationId(restored[0].id);
      setStorageReady(true);
      setCloudReady(true);
    };

    restoreConversations();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(PROVIDER_KEY)
      .then((saved) => { if (mounted && (saved === 'gemini' || saved === 'openai')) setProvider(saved); })
      .catch((error) => Sentry.captureException(error))
      .finally(() => { if (mounted) setProviderReady(true); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!providerReady) return;
    AsyncStorage.setItem(PROVIDER_KEY, provider)
      .catch((error) => Sentry.captureException(error));
  }, [provider, providerReady]);

  useEffect(() => {
    if (!storageReady) return;
    AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations))
      .catch((error) => Sentry.captureException(error));
  }, [conversations, storageReady]);

  useEffect(() => {
    if (!cloudReady || !supabaseConfigured || conversations.length === 0) return;
    syncCloudConversations(conversations)
      .catch((error) => Sentry.captureException(error));
  }, [conversations, cloudReady]);
  const [searchQuery, setSearchQuery] = useState('');
  const [writingText, setWritingText] = useState('');
  const [calculation, setCalculation] = useState('');
  const [calculationResult, setCalculationResult] = useState('');
  const t = copy[lang];
  const rtl = lang === 'ar';

  const title = useMemo(() => {
    if (screen === 'home') return t.home;
    if (screen === 'chat') return t.chat;
    if (screen === 'history') return t.history;
    if (screen === 'settings') return t.settings;
    const extra = { images: t.images, library: t.library, customize: t.customize, projects: t.projects, remote: t.remote, explore: t.explore };
    return extra[screen] || (features.find((f) => f.id === screen) ? t[screen] : t.home);
  }, [screen, t]);

  const openChat = () => setScreen('chat');

  const sendMessage = async () => {
    const value = draft.trim();
    if (!value || !storageReady || sending) return;
    const timestamp = Date.now();
    const id = activeConversationId && activeConversation ? activeConversationId : String(timestamp);
    const message = { id: String(timestamp), text: value, role: 'user', createdAt: timestamp };
    const nextMessages = [...(activeConversation?.messages || []), message];
    if (!activeConversationId || !activeConversation) {
      setConversations((old) => [{ id, title: value.slice(0, 48), createdAt: timestamp, updatedAt: timestamp, messages: [message] }, ...old]);
    } else {
      setConversations((old) => old.map((item) => item.id === id
        ? { ...item, updatedAt: timestamp, messages: [...item.messages, message] }
        : item));
    }
    setActiveConversationId(id);
    setDraft('');
    setChatError('');
    setSending(true);
    try {
      const response = await fetch(CHAT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          messages: nextMessages.slice(-24).map((item) => ({ role: item.role, text: item.text })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || t.chatError);
      const replyTime = Date.now();
      const reply = { id: String(replyTime) + '-assistant', text: data.reply, role: 'assistant', createdAt: replyTime };
      setConversations((old) => old.map((item) => item.id === id
        ? { ...item, updatedAt: replyTime, messages: [...item.messages, reply] }
        : item));
    } catch (error) {
      setChatError(error?.message || t.chatError);
      Sentry.captureException(error);
    } finally {
      setSending(false);
    }
  };

  const NavButton = ({ id, icon, label }) => (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected: screen === id }}
      onPress={() => setScreen(id)}
      style={styles.navItem}
    >
      <Text style={[styles.navIcon, screen === id && styles.navActive]}>{icon}</Text>
      <Text numberOfLines={1} style={[styles.navLabel, screen === id && styles.navActive]}>{label}</Text>
    </TouchableOpacity>
  );

  const Header = () => (
    <View style={[styles.header, rtl && styles.rowReverse]}>
      <TouchableOpacity style={styles.menuButton} onPress={() => setDrawerOpen(true)} accessibilityLabel={rtl ? 'فتح القائمة' : 'Open menu'}><Text style={styles.menuButtonText}>☰</Text></TouchableOpacity>
      <View style={{ flex: 1 }}>
        <Text style={styles.brand}>LIFE <Text style={{ color: C.purple }}>AI</Text></Text>
        <Text style={styles.tagline}>{t.tagline}</Text>
      </View>
      <TouchableOpacity style={styles.avatar} onPress={() => setScreen('settings')} accessibilityLabel={t.settings}>
        <Text style={styles.avatarText}>L</Text>
      </TouchableOpacity>
    </View>
  );

  const Home = () => (
    <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      <Header />
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>✦  LIFE AI</Text>
        <Text style={[styles.heroTitle, rtl && styles.rtlText]}>{t.greeting}</Text>
        <Text style={[styles.heroSub, rtl && styles.rtlText]}>{t.intro}</Text>
        <View style={styles.heroGlow} />
      </View>

      <TouchableOpacity style={[styles.assistantCard, rtl && styles.rowReverse]} onPress={openChat} activeOpacity={0.85}>
        <View style={styles.assistantIcon}><Text style={styles.assistantIconText}>✦</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t.assistant}</Text>
          <Text style={[styles.cardDesc, rtl && styles.rtlText]}>{t.assistantDesc}</Text>
          <Text style={[styles.cardLink, rtl && styles.rtlText]}>{t.chat}  →</Text>
        </View>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, rtl && styles.rtlText]}>{t.shortcuts}</Text>
      <View style={styles.featureGrid}>
        {features.map((f) => (
          <TouchableOpacity key={f.id} style={styles.featureCard} onPress={() => setScreen(f.id)} activeOpacity={0.8}>
            <View style={[styles.featureIcon, { backgroundColor: f.color + '20' }]}>
              <Text style={[styles.featureIconText, { color: f.color }]}>{f.icon}</Text>
            </View>
            <Text style={[styles.featureTitle, rtl && styles.rtlText]}>{t[f.id]}</Text>
            <Text style={styles.featureArrow}>↗</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.footer}>{t.version}</Text>
    </ScrollView>
  );

  const Chat = () => (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.chatPage}>
        <Header />
        <View style={[styles.chatActions, rtl && styles.rowReverse]}><TouchableOpacity onPress={() => { setActiveConversationId(null); setScreen('chat'); }} style={styles.newChatButton}><Text style={styles.newChatText}>＋ {t.newChat}</Text></TouchableOpacity></View>
        <View style={styles.chatIntro}>
          <View style={styles.assistantIcon}><Text style={styles.assistantIconText}>✦</Text></View>
          <Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t.chat}</Text>
          <Text style={[styles.cardDesc, rtl && styles.rtlText]}>{t.chatWelcome}</Text>
        </View>
        <ScrollView style={styles.messageList} contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
          {messages.map((m) => (
            <View key={m.id} style={[styles.messageBubble, m.role === 'assistant' ? styles.messageAssistant : (rtl ? styles.messageRtl : styles.messageLtr)]}>
              <Text style={styles.messageText}>{m.text}</Text>
            </View>
          ))}
          {messages.length === 0 && <Text style={[styles.chatNote, rtl && styles.rtlText]}>{t.chatNote}</Text>}
          {!!chatError && <Text style={styles.chatError}>{chatError}</Text>}
          {sending && <Text style={styles.chatNote}>{t.sending}</Text>}
        </ScrollView>
        <View style={[styles.composer, rtl && styles.rowReverse]}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={t.ask}
            placeholderTextColor={C.muted}
            style={[styles.input, rtl && { textAlign: 'right' }]}
            multiline
            returnKeyType="send"
            onSubmitEditing={sendMessage}
          />
          <TouchableOpacity disabled={sending || !draft.trim()} style={[styles.sendButton, (sending || !draft.trim()) && { opacity: 0.5 }]} onPress={sendMessage} accessibilityLabel={t.send}>
            <Text style={styles.sendText}>↑</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );

  const FeatureScreen = () => (
    <ScrollView style={styles.flex} contentContainerStyle={styles.secondaryPage} keyboardShouldPersistTaps="handled">
      <Header />
      {screen === 'search' ? (
        <View style={styles.toolPanel}>
          <Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t.search}</Text>
          <Text style={[styles.cardDesc, rtl && styles.rtlText]}>{rtl ? 'اكتب ما تريد البحث عنه وسنفتح لك نتائج الويب.' : 'Enter a topic and open live web results in your browser.'}</Text>
          <TextInput value={searchQuery} onChangeText={setSearchQuery} placeholder={t.searchHint} placeholderTextColor={C.muted} style={[styles.toolInput, rtl && styles.rtlText]} returnKeyType="search" onSubmitEditing={() => searchQuery.trim() && Linking.openURL('https://www.google.com/search?q=' + encodeURIComponent(searchQuery.trim()))} />
          <TouchableOpacity disabled={!searchQuery.trim()} onPress={() => Linking.openURL('https://www.google.com/search?q=' + encodeURIComponent(searchQuery.trim()))} style={[styles.primaryButton, !searchQuery.trim() && { opacity: 0.45 }]}><Text style={styles.primaryButtonText}>{t.searchAction} ↗</Text></TouchableOpacity>
        </View>
      ) : screen === 'writing' ? (
        <View style={styles.toolPanel}>
          <Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t.writing}</Text>
          <Text style={[styles.cardDesc, rtl && styles.rtlText]}>{rtl ? 'اكتب مسودتك ثم شاركها مع التطبيقات الموجودة على جهازك.' : 'Draft your text, then share it with apps on your device.'}</Text>
          <TextInput multiline value={writingText} onChangeText={setWritingText} placeholder={t.writingHint} placeholderTextColor={C.muted} style={[styles.toolInput, styles.writingInput, rtl && styles.rtlText]} textAlignVertical="top" />
          <TouchableOpacity disabled={!writingText.trim()} onPress={() => Share.share({ message: writingText })} style={[styles.primaryButton, !writingText.trim() && { opacity: 0.45 }]}><Text style={styles.primaryButtonText}>{t.shareText}</Text></TouchableOpacity>
        </View>
      ) : screen === 'tools' ? (
        <View style={styles.toolPanel}>
          <Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t.toolsTitle}</Text>
          <Text style={[styles.cardDesc, rtl && styles.rtlText]}>{t.calculator}</Text>
          <TextInput value={calculation} onChangeText={setCalculation} placeholder={t.calculatorHint} placeholderTextColor={C.muted} keyboardType="numbers-and-punctuation" style={styles.toolInput} />
          <TouchableOpacity onPress={() => {
            const safe = calculation.trim();
            if (!safe || !/^[0-9+\-*/().% ]+$/.test(safe)) { setCalculationResult(rtl ? 'تحقق من العملية الحسابية' : 'Check the expression'); return; }
            try {
              const tokens = safe.match(/\d+(?:\.\d+)?|[()+\-*/%]/g) || [];
              if (tokens.join('') !== safe.replace(/\s/g, '')) throw new Error('Invalid');
              const values = [];
              const ops = [];
              const prec = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2 };
              const apply = () => { const op = ops.pop(); const b = values.pop(); const a = values.pop(); if (op === '+') values.push(a+b); else if (op === '-') values.push(a-b); else if (op === '*') values.push(a*b); else if (op === '/') values.push(a/b); else if (op === '%') values.push(a%b); };
              let expectNumber = true;
              tokens.forEach((token) => {
                if (/^\d/.test(token)) { if (!expectNumber) throw new Error('Invalid'); values.push(Number(token)); expectNumber = false; }
                else if (token === '(') { ops.push(token); expectNumber = true; }
                else if (token === ')') { while (ops.length && ops[ops.length-1] !== '(') apply(); if (ops.pop() !== '(') throw new Error('Invalid'); expectNumber = false; }
                else { if (expectNumber) { if (token === '-') { values.push(0); } else throw new Error('Invalid'); } while (ops.length && ops[ops.length-1] !== '(' && prec[ops[ops.length-1]] >= prec[token]) apply(); ops.push(token); expectNumber = true; }
              });
              while (ops.length) { if (ops[ops.length-1] === '(') throw new Error('Invalid'); apply(); }
              if (values.length !== 1 || !Number.isFinite(values[0])) throw new Error('Invalid');
              setCalculationResult(String(Number(values[0].toFixed(8))));
            } catch { setCalculationResult(rtl ? 'عملية غير صحيحة' : 'Invalid calculation'); }
          }} style={styles.primaryButton}><Text style={styles.primaryButtonText}>{t.calculate}</Text></TouchableOpacity>
          {!!calculationResult && <Text style={styles.resultText}>{t.result}: {calculationResult}</Text>}
        </View>
      ) : (
        <View style={styles.comingCard}>
          <View style={styles.largeFeatureIcon}><Text style={styles.largeFeatureIconText}>✦</Text></View>
          <Text style={[styles.heroTitle, rtl && styles.rtlText]}>{title}</Text>
          <Text style={[styles.cardDesc, rtl && styles.rtlText]}>{t.coming}</Text>
        </View>
      )}
    </ScrollView>
  );

  const History = () => (
    <View style={styles.secondaryPage}>
      <Header />
      <Text style={[styles.sectionTitle, rtl && styles.rtlText]}>{t.savedConversations}</Text>
      <ScrollView style={styles.flex} contentContainerStyle={{ gap: 10, paddingBottom: 24 }}>
        {conversations.length === 0 ? <View style={styles.emptyState}><Text style={styles.emptyIcon}>◷</Text><Text style={[styles.cardDesc, rtl && styles.rtlText]}>{t.noConversations}</Text></View> : conversations.map((item) => (
          <TouchableOpacity key={item.id} onPress={() => { setActiveConversationId(item.id); setScreen('chat'); }} style={[styles.historyCard, rtl && styles.rowReverse]}>
            <View style={{ flex: 1 }}><Text numberOfLines={1} style={[styles.historyTitle, rtl && styles.rtlText]}>{item.title || t.chat}</Text><Text style={[styles.historyMeta, rtl && styles.rtlText]}>{(item.messages || []).length} • {new Date(item.updatedAt || item.createdAt).toLocaleString()}</Text></View>
            <Text style={styles.featureArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const Settings = () => (
    <View style={styles.secondaryPage}>
      <Header />
      <Text style={[styles.sectionTitle, rtl && styles.rtlText]}>{t.aiProvider}</Text>
      <Text style={[styles.cardDesc, rtl && styles.rtlText]}>{t.providerHelp}</Text>
      <View style={styles.settingsCard}>
        <TouchableOpacity style={[styles.settingRow, rtl && styles.rowReverse]} onPress={() => setProvider('gemini')}>
          <Text style={styles.settingText}>{t.gemini}</Text><Text style={styles.check}>{provider === 'gemini' ? '✓' : ''}</Text>
        </TouchableOpacity>
        <View style={styles.separator} />
        <TouchableOpacity style={[styles.settingRow, rtl && styles.rowReverse]} onPress={() => setProvider('openai')}>
          <Text style={styles.settingText}>{t.chatgpt}</Text><Text style={styles.check}>{provider === 'openai' ? '✓' : ''}</Text>
        </TouchableOpacity>
      </View>
      <Text style={[styles.sectionTitle, rtl && styles.rtlText]}>{t.language}</Text>
      <View style={styles.settingsCard}>
        <TouchableOpacity style={[styles.settingRow, rtl && styles.rowReverse]} onPress={() => setLang('en')}>
          <Text style={styles.settingText}>{t.english}</Text><Text style={styles.check}>{lang === 'en' ? '✓' : ''}</Text>
        </TouchableOpacity>
        <View style={styles.separator} />
        <TouchableOpacity style={[styles.settingRow, rtl && styles.rowReverse]} onPress={() => setLang('ar')}>
          <Text style={styles.settingText}>{t.arabic}</Text><Text style={styles.check}>{lang === 'ar' ? '✓' : ''}</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.footer}>{t.version}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <View style={styles.flex}>
        <View pointerEvents="none" style={styles.backgroundArt}>
          <View style={styles.backgroundOrbOne} />
          <View style={styles.backgroundOrbTwo} />
          <View style={styles.backgroundOrbThree} />
          <View style={styles.backgroundOrbit} />
        </View>
        {screen === 'home' ? <Home /> :
          screen === 'chat' ? <Chat /> :
          screen === 'history' ? <History /> :
          screen === 'settings' ? <Settings /> : <FeatureScreen />}
      </View>
      <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
        <View style={styles.drawerBackdrop}>
          <TouchableOpacity style={styles.drawerScrim} activeOpacity={1} onPress={() => setDrawerOpen(false)} />
          <View style={[styles.drawerPanel, rtl && { alignSelf: 'flex-end' }]}>
            <View style={[styles.drawerHeader, rtl && styles.rowReverse]}><Text style={styles.drawerBrand}>LIFE AI</Text><TouchableOpacity onPress={() => setDrawerOpen(false)}><Text style={styles.drawerClose}>×</Text></TouchableOpacity></View>
            <TouchableOpacity style={[styles.drawerNewChat, rtl && styles.rowReverse]} onPress={() => { setActiveConversationId(null); setDraft(''); setChatError(''); setScreen('chat'); setDrawerOpen(false); }}><Text style={styles.drawerNewChatText}>＋  {t.newChat}</Text></TouchableOpacity>
            {[
              ['images', '▧', t.images], ['library', '▤', t.library], ['customize', '☷', t.customize], ['projects', '▱', t.projects], ['remote', '▣', t.remote], ['explore', '⊞', t.explore],
            ].map(([id, icon, label]) => <TouchableOpacity key={id} style={[styles.drawerItem, rtl && styles.rowReverse]} onPress={() => { setScreen(id); setDrawerOpen(false); }}><Text style={styles.drawerIcon}>{icon}</Text><Text style={styles.drawerLabel}>{label}</Text></TouchableOpacity>)}
            <View style={styles.drawerDivider} />
            <Text style={[styles.drawerSection, rtl && styles.rtlText]}>{t.history}</Text>
            <ScrollView style={styles.drawerHistory} keyboardShouldPersistTaps="handled">
              {conversations.length === 0 ? <Text style={[styles.drawerEmpty, rtl && styles.rtlText]}>{t.noConversations}</Text> : conversations.map((item) => <TouchableOpacity key={item.id} style={styles.drawerHistoryItem} onPress={() => { setActiveConversationId(item.id); setScreen('chat'); setDrawerOpen(false); }}><Text numberOfLines={1} style={[styles.drawerHistoryText, rtl && styles.rtlText]}>{item.title || t.chat}</Text></TouchableOpacity>)}
            </ScrollView>
            <View style={[styles.drawerFooter, rtl && styles.rowReverse]}><TouchableOpacity style={styles.drawerSettings} onPress={() => { setScreen('settings'); setDrawerOpen(false); }}><Text style={styles.drawerSettingsText}>⚙  {t.settings}</Text></TouchableOpacity><TouchableOpacity style={styles.drawerSettings} onPress={() => { setScreen('history'); setDrawerOpen(false); }}><Text style={styles.drawerSettingsText}>{t.history} ›</Text></TouchableOpacity></View>
          </View>
        </View>
      </Modal>
      <View style={[styles.bottomNav, rtl && styles.rowReverse]}>
        <NavButton id="home" icon="⌂" label={t.home} />
        <NavButton id="chat" icon="✦" label={t.chat} />
        <NavButton id="history" icon="◷" label={t.history} />
        <NavButton id="settings" icon="⚙" label={t.settings} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  backgroundArt: { ...StyleSheet.absoluteFillObject, overflow: 'hidden', zIndex: 0 },
  backgroundOrbOne: { position: 'absolute', width: 310, height: 310, borderRadius: 155, top: -145, right: -115, backgroundColor: '#765BFF', opacity: 0.16 },
  backgroundOrbTwo: { position: 'absolute', width: 270, height: 270, borderRadius: 135, bottom: -125, left: -135, backgroundColor: '#21BFC1', opacity: 0.11 },
  backgroundOrbThree: { position: 'absolute', width: 170, height: 170, borderRadius: 85, top: '42%', right: -125, backgroundColor: '#9A6BFF', opacity: 0.08 },
  backgroundOrbit: { position: 'absolute', width: 360, height: 360, borderRadius: 180, borderWidth: 1, borderColor: '#A99CFF', opacity: 0.07, top: '22%', left: -210 },
  page: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 26, gap: 22 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  menuButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  menuButtonText: { color: C.text, fontSize: 22 },
  drawerBackdrop: { flex: 1, flexDirection: 'row', backgroundColor: '#00000088' },
  drawerScrim: { flex: 1 },
  drawerPanel: { width: '84%', maxWidth: 360, height: '100%', backgroundColor: '#111318', paddingTop: 48, paddingHorizontal: 20, paddingBottom: 22, borderRightWidth: 1, borderColor: C.line },
  drawerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  drawerBrand: { color: C.text, fontSize: 24, fontWeight: '800' },
  drawerClose: { color: C.muted, fontSize: 30, paddingHorizontal: 8 },
  drawerNewChat: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#315FE8', borderRadius: 16, padding: 14, marginBottom: 14 },
  drawerNewChatText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  drawerItem: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 8 },
  drawerIcon: { color: C.text, fontSize: 23, width: 28, textAlign: 'center' },
  drawerLabel: { color: C.text, fontSize: 15, fontWeight: '500' },
  drawerDivider: { height: 1, backgroundColor: '#34363C', marginVertical: 16 },
  drawerSection: { color: C.text, fontSize: 15, fontWeight: '700', marginBottom: 8 },
  drawerHistory: { flex: 1 },
  drawerEmpty: { color: C.muted, fontSize: 13, paddingVertical: 12 },
  drawerHistoryItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#25272D' },
  drawerHistoryText: { color: '#E4E5E8', fontSize: 14 },
  drawerFooter: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#34363C', paddingTop: 14 },
  drawerSettings: { paddingVertical: 8, paddingHorizontal: 4 },
  drawerSettingsText: { color: C.text, fontSize: 13 },
  rowReverse: { flexDirection: 'row-reverse' },
  brand: { color: C.text, fontSize: 24, fontWeight: '800', letterSpacing: 1.2 },
  tagline: { color: C.muted, fontSize: 11, marginTop: 3 },
  avatar: { width: 42, height: 42, borderRadius: 15, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: C.purple, fontSize: 18, fontWeight: '800' },
  hero: { paddingTop: 20, paddingBottom: 10, position: 'relative' },
  eyebrow: { color: C.cyan, fontSize: 11, fontWeight: '700', letterSpacing: 2, marginBottom: 14 },
  heroTitle: { color: C.text, fontSize: 31, fontWeight: '800', letterSpacing: -0.7 },
  heroSub: { color: C.muted, fontSize: 15, marginTop: 8, lineHeight: 23 },
  rtlText: { textAlign: 'right' },
  heroGlow: { position: 'absolute', width: 130, height: 130, borderRadius: 65, backgroundColor: '#8B7CFF12', right: -30, top: 0 },
  assistantCard: { flexDirection: 'row', gap: 15, padding: 19, backgroundColor: C.panel2, borderRadius: 22, borderWidth: 1, borderColor: '#8B7CFF45' },
  assistantIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: '#8B7CFF24', alignItems: 'center', justifyContent: 'center' },
  assistantIconText: { color: C.purple, fontSize: 25 },
  cardTitle: { color: C.text, fontSize: 17, fontWeight: '700' },
  cardDesc: { color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 7 },
  cardLink: { color: C.purple, fontSize: 12, fontWeight: '700', marginTop: 12 },
  sectionTitle: { color: C.text, fontSize: 18, fontWeight: '700', marginBottom: -8 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  featureCard: { width: '48%', minHeight: 132, flexGrow: 1, backgroundColor: C.panel, borderRadius: 19, padding: 15, borderWidth: 1, borderColor: C.line, justifyContent: 'space-between' },
  featureIcon: { width: 39, height: 39, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  featureIconText: { fontSize: 23, fontWeight: '600' },
  featureTitle: { color: C.text, fontSize: 14, fontWeight: '650', marginTop: 13 },
  featureArrow: { color: C.muted, position: 'absolute', right: 14, bottom: 14, fontSize: 16 },
  footer: { color: '#626D82', textAlign: 'center', fontSize: 11, marginTop: 8 },
  chatPage: { flex: 1, paddingHorizontal: 18, paddingTop: 18, paddingBottom: 12 },
  chatActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 },
  newChatButton: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 12, backgroundColor: C.panel2, borderWidth: 1, borderColor: C.line },
  newChatText: { color: C.cyan, fontSize: 12, fontWeight: '700' },
  historyCard: { flexDirection: 'row', alignItems: 'center', padding: 15, backgroundColor: C.panel, borderRadius: 15, borderWidth: 1, borderColor: C.line },
  historyTitle: { color: C.text, fontSize: 14, fontWeight: '700' },
  historyMeta: { color: C.muted, fontSize: 11, marginTop: 6 },
  chatIntro: { alignItems: 'center', paddingVertical: 22, gap: 9 },
  messageList: { flex: 1 },
  chatNote: { color: C.muted, fontSize: 12, textAlign: 'center', marginTop: 18, lineHeight: 20 },
  messageBubble: { maxWidth: '85%', backgroundColor: C.panel2, borderRadius: 17, padding: 13 },
  messageLtr: { alignSelf: 'flex-end', borderBottomRightRadius: 5 },
  messageRtl: { alignSelf: 'flex-start', borderBottomLeftRadius: 5 },
  messageText: { color: C.text, fontSize: 14, lineHeight: 21 },
  messageAssistant: { alignSelf: 'flex-start', backgroundColor: C.panel, borderBottomLeftRadius: 5, maxWidth: '90%', borderWidth: 1, borderColor: C.line },
  chatError: { color: '#FF8D8D', fontSize: 12, textAlign: 'center', paddingVertical: 8 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: C.panel, borderWidth: 1, borderColor: C.line, borderRadius: 17, padding: 7, marginTop: 12 },
  input: { flex: 1, color: C.text, fontSize: 14, maxHeight: 100, paddingHorizontal: 10, paddingVertical: 8 },
  sendButton: { width: 40, height: 40, borderRadius: 13, backgroundColor: C.purple, alignItems: 'center', justifyContent: 'center' },
  sendText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  secondaryPage: { flex: 1, paddingHorizontal: 22, paddingTop: 18, gap: 22 },
  comingCard: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingBottom: 60 },
  largeFeatureIcon: { width: 74, height: 74, borderRadius: 25, backgroundColor: '#8B7CFF20', alignItems: 'center', justifyContent: 'center' },
  largeFeatureIconText: { color: C.purple, fontSize: 40 },
  primaryButton: { marginTop: 14, backgroundColor: C.purple, borderRadius: 13, paddingHorizontal: 22, paddingVertical: 12 },
  primaryButtonText: { color: '#fff', fontWeight: '700' },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingBottom: 60 },
  emptyIcon: { color: C.purple, fontSize: 45, marginBottom: 8 },
  toolPanel: { backgroundColor: C.panel, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: C.line, gap: 14 },
  toolInput: { minHeight: 52, color: C.text, backgroundColor: C.panel2, borderRadius: 13, borderWidth: 1, borderColor: C.line, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14 },
  writingInput: { minHeight: 220 },
  resultText: { color: C.cyan, fontSize: 17, fontWeight: '700' },
  settingsCard: { backgroundColor: C.panel, borderRadius: 18, paddingHorizontal: 17, borderWidth: 1, borderColor: C.line },
  settingRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settingText: { color: C.text, fontSize: 15 },
  check: { color: C.cyan, fontSize: 18, fontWeight: '800' },
  separator: { height: 1, backgroundColor: C.line },
  bottomNav: { minHeight: 68, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.bg, paddingHorizontal: 8, paddingBottom: 5 },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 7 },
  navIcon: { color: C.muted, fontSize: 19 },
  navLabel: { color: C.muted, fontSize: 10, fontWeight: '600' },
  navActive: { color: C.purple },
});

export default Sentry.wrap(App);
