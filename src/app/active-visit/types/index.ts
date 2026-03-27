export type ActiveVisitCopy = {
  sessionLabel: string;
  activeLabel: string;
  nikLabel: string;
  checkInTimeLabel: string;
  purposeLabel: string;
  checkoutLabel: string;
  checkoutHint: string;
};

export type ActiveVisitData = {
  fullName: string;
  nik: string;
  purpose: string;
  checkinAtLabel: string;
};

export type ActiveSession = {
  sessionId: string;
  status: string;
  visitor: {
    visitorId: string;
    fullName: string;
    nik: string;
  };
  checkin: {
    checkinId: string;
    checkinAt: string;
  };
  visitIntent: {
    purposeId: string;
    label: string;
  };
};

export type CheckoutResult = {
  checkoutId: string;
  sessionId: string;
  status: string;
  checkoutAt: string;
};
