export type User = {
  id: string;
  name: string;
  email: string;
  password?: string;
  avatarUrl: string;
  bio: string;
  skills: string[]; // skills they can teach
  interests: string[]; // skills they want to learn
  rating: number;
  reviews: number;
};

export type Session = {
  id: string;
  studentId: string;
  teacherId: string;
  skill: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  requestedAt: string;
  scheduledAt?: string;
  completedAt?: string;
};

export type Notification = {
  id: string;
  userId: string;
  type: 'session_request' | 'session_update' | 'feedback_request';
  message: string;
  fromUserName: string;
  fromUserAvatar: string;
  relatedSessionId?: string;
  isRead: boolean;
  createdAt: string;
};
