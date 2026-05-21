import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const wsUrl = `${API_BASE_URL}/ws`;

let stompClient = null;
let currentSubscription = null;
let currentSubscribedUnitId = null;
let messageCallback = null;

export const connectChatSocket = (onConnected = null) => {
  if (stompClient && stompClient.connected) {
    if (onConnected) onConnected();
    return;
  }

  try {
    stompClient = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log("Chat WebSocket connected");
        if (onConnected) onConnected();
        
        // Re-subscribe if we had an active unit subscription when connection broke and got restored
        if (currentSubscribedUnitId && messageCallback) {
          resubscribe(currentSubscribedUnitId, messageCallback);
        }
      },
      onStompError: (frame) => {
        console.error("Chat STOMP Broker error:", frame.headers["message"]);
      },
      onWebSocketClose: () => {
        console.log("Chat WebSocket connection closed");
      }
    });

    stompClient.activate();
  } catch (err) {
    console.error("Error activating Chat WebSocket:", err);
  }
};

const resubscribe = (unitId, onMessage) => {
  if (currentSubscription) {
    try {
      currentSubscription.unsubscribe();
    } catch (err) {
      console.warn("Unsubscribe failed during resubscribe:", err);
    }
  }

  if (stompClient && stompClient.connected) {
    currentSubscription = stompClient.subscribe(`/topic/chat/units/${unitId}`, (frame) => {
      try {
        const message = JSON.parse(frame.body);
        if (onMessage) onMessage(message);
      } catch (err) {
        console.error("Error parsing chat message:", err);
      }
    });
    currentSubscribedUnitId = unitId;
    messageCallback = onMessage;
    console.log(`Subscribed to chat unit: ${unitId}`);
  }
};

export const subscribeToUnitChat = (unitId, onMessage) => {
  if (!unitId) return;

  currentSubscribedUnitId = unitId;
  messageCallback = onMessage;

  if (stompClient && stompClient.connected) {
    resubscribe(unitId, onMessage);
  } else {
    // If not connected, connect first, subscription will be handled in onConnect
    connectChatSocket(() => {
      resubscribe(unitId, onMessage);
    });
  }
};

export const unsubscribeFromUnitChat = (unitId) => {
  if (currentSubscription) {
    try {
      currentSubscription.unsubscribe();
      console.log(`Unsubscribed from unit chat: ${unitId}`);
    } catch (err) {
      console.warn("Unsubscribe error:", err);
    }
    currentSubscription = null;
  }
  currentSubscribedUnitId = null;
  messageCallback = null;
};

export const disconnectChatSocket = () => {
  unsubscribeFromUnitChat(currentSubscribedUnitId);
  if (stompClient) {
    try {
      stompClient.deactivate();
      console.log("Chat WebSocket deactivated");
    } catch (err) {
      console.error("Error deactivating Chat WebSocket:", err);
    }
    stompClient = null;
  }
};
