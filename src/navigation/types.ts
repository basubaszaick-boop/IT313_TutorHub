export type SessionsStackParamList = {
  SessionsList: undefined;

  SessionDetails: {
    sessionId: number;
  };

  BookingForm: {
    sessionId: number;
  };
};

export type RootTabParamList = {
  Sessions: undefined;
  MyBookings: undefined;
  Profile: undefined;
};