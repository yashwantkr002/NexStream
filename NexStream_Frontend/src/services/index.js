// src/services/index.js
import api from './api.js';
import AuthService from './auth.service.js';
import VideoService from './video.service.js';
import CommentService from './comment.service.js';
import PlaylistService from './playlist.service.js';
import SubscriptionService from './subscription.service.js';
import ChannelService from './channel.service.js'; // ⚡ छूटा हुआ इम्पोर्ट जोड़ा गया
import LikeService from './like.service.js'; // ⚡ नया इम्पोर्ट जोड़ा गया
import VideoProgressService from './videoProgress.service.js';
export {
  api,
  AuthService,
  VideoService,
  CommentService,
  PlaylistService,
  SubscriptionService,
  ChannelService, // ⚡ सेंट्रलाइज्ड एक्सपोर्ट्स
  LikeService, // ⚡ सेंट्रलाइज्ड एक्सपोर्ट्स
  VideoProgressService // ⚡ सेंट्रलाइज्ड एक्सपोर्ट्स
};