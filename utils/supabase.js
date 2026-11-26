import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.EXPO_PUBLIC_SUPABASE_KEY ||
  '';

export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-publishable-key',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

export async function ensureCloudUser() {
  if (!supabaseConfigured) return null;
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (sessionData.session?.user) return sessionData.session.user;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  return data.user || null;
}

export async function loadCloudConversations() {
  const user = await ensureCloudUser();
  if (!user) return [];
  const { data: chats, error: chatsError } = await supabase
    .from('life_ai_conversations')
    .select('id, client_id, title, created_at, updated_at')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });
  if (chatsError) throw chatsError;
  if (!chats?.length) return [];

  const { data: rows, error: messagesError } = await supabase
    .from('life_ai_messages')
    .select('client_id, conversation_id, role, content, created_at')
    .eq('user_id', user.id)
    .in('conversation_id', chats.map((chat) => chat.id))
    .order('created_at', { ascending: true });
  if (messagesError) throw messagesError;

  return chats.map((chat) => ({
    id: chat.client_id,
    title: chat.title,
    createdAt: new Date(chat.created_at).getTime(),
    updatedAt: new Date(chat.updated_at).getTime(),
    messages: (rows || [])
      .filter((message) => message.conversation_id === chat.id)
      .map((message) => ({
        id: message.client_id,
        text: message.content,
        role: message.role,
        createdAt: new Date(message.created_at).getTime(),
      })),
  }));
}

let syncQueue = Promise.resolve();

async function performConversationSync(conversations) {
  const user = await ensureCloudUser();
  if (!user || !conversations?.length) return;
  for (const conversation of conversations) {
    const { data: chat, error: chatError } = await supabase
      .from('life_ai_conversations')
      .upsert({
        user_id: user.id,
        client_id: String(conversation.id),
        title: String(conversation.title || 'New chat').slice(0, 160),
        created_at: new Date(conversation.createdAt || Date.now()).toISOString(),
        updated_at: new Date(conversation.updatedAt || Date.now()).toISOString(),
      }, { onConflict: 'user_id,client_id' })
      .select('id')
      .single();
    if (chatError) throw chatError;

    const messages = (conversation.messages || []).map((message) => ({
      user_id: user.id,
      conversation_id: chat.id,
      client_id: String(message.id),
      role: message.role === 'assistant' ? 'assistant' : 'user',
      content: String(message.text || '').slice(0, 8000),
      created_at: new Date(message.createdAt || Date.now()).toISOString(),
    })).filter((message) => message.content.trim());

    if (messages.length) {
      const { error: messagesError } = await supabase
        .from('life_ai_messages')
        .upsert(messages, { onConflict: 'user_id,client_id' });
      if (messagesError) throw messagesError;
    }
  }
}

export function syncCloudConversations(conversations) {
  const snapshot = JSON.parse(JSON.stringify(conversations || []));
  syncQueue = syncQueue.catch(() => undefined).then(() => performConversationSync(snapshot));
  return syncQueue;
}
