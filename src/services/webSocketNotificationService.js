import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const wsUrl = `${API_BASE_URL}/ws`;

let stompClient = null;
let currentMemberId = null;
const listeners = new Set();

export const addNotificationListener = (callback) => {
  listeners.add(callback);
};

export const removeNotificationListener = (callback) => {
  listeners.delete(callback);
};

const notifyAll = (notification) => {
  listeners.forEach((callback) => {
    try {
      callback(notification);
    } catch (err) {
      console.error("Error in notification listener:", err);
    }
  });
};

export const connectNotificationSocket = (memberId, onNotification = null) => {
  if (!memberId) return;

  if (onNotification) {
    addNotificationListener(onNotification);
  }

  // If already connected for the same member, do not reconnect
  if (stompClient && currentMemberId === memberId) {
    return;
  }

  // If already connected for a different member, disconnect first
  if (stompClient) {
    disconnectNotificationSocket();
  }

  currentMemberId = memberId;

  try {
    stompClient = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log(`Connected to WS for member: ${memberId}`);
        stompClient.subscribe(`/topic/notifications/${memberId}`, (message) => {
          try {
            const notification = JSON.parse(message.body);
            notifyAll(notification);
          } catch (err) {
            console.error("Failed to parse realtime notification:", err);
          }
        });
      },
      onStompError: (frame) => {
        console.error("Broker reported error: " + frame.headers["message"]);
        console.error("Additional details: " + frame.body);
      },
      onWebSocketClose: () => {
        console.log("WebSocket connection closed");
      }
    });

    stompClient.activate();
  } catch (err) {
    console.error("Error activating WebSocket client:", err);
  }
};

export const disconnectNotificationSocket = () => {
  if (stompClient) {
    try {
      stompClient.deactivate();
    } catch (err) {
      console.error("Error deactivating WebSocket:", err);
    }
    stompClient = null;
  }
  currentMemberId = null;
};
