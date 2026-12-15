// All game rounds live here as data. Add a new round by adding one object.
// Every brand, domain and number below is fictional.
//
// Fields:
//   type     "email" | "sms" | "login"
//   answer   "phish" | "legit"
//   category the trick type, used in the final report
//   clues    red flags (for phish) or trust signals (for legit), shown after answering
//   Links are written as [[shown text|real destination]] inside the body.

const SCENARIOS = [
  {
    type: "sms",
    sender: "BX-BDBANK",
    time: "9:14 AM",
    body: "Dear Customer, your Bharat Digital Bank KYC expires TODAY. Account will be blocked in 2 hrs. Update now: [[bdbank-kyc-update.in/verify|http://bdbank-kyc-update.in/verify]]",
    answer: "phish",
    category: "Fake KYC / urgency",
    clues: [
      "Urgency: \"blocked in 2 hrs\" pushes you to act without thinking",
      "Lookalike domain: bdbank-kyc-update.in is not the bank's real site",
      "Banks never ask you to complete KYC through an SMS link"
    ]
  },
  {
    type: "email",
    fromName: "QuickPay",
    fromEmail: "receipts@quickpay.example",
    to: "you@mail.example",
    subject: "Payment receipt: ₹349 to FreshMart",
    time: "Yesterday, 7:42 PM",
    body: "Hi Samiksha,\n\nYou paid ₹349 to FreshMart on 14 Dec, 7:41 PM.\nTransaction ID: QP82731649\n\nYou can view this payment in the QuickPay app under History. We will never ask for your PIN or OTP.\n\nTeam QuickPay",
    answer: "legit",
    category: "Transaction receipt",
    clues: [
      "Sent from the company's own domain (quickpay.example)",
      "No link to click and no request for money, PIN or OTP",
      "Points you to check inside the official app instead"
    ]
  },
  {
    type: "sms",
    sender: "+91 98xxxxx210",
    time: "11:02 AM",
    body: "Your ShipFast parcel is held at customs. Pay ₹49 clearance fee within 24 hrs or it will be returned: [[shipfast-track.co/pay|http://shipfast-track.co.payment-help.xyz/pay]]",
    answer: "phish",
    category: "Fake delivery fee",
    clues: [
      "Sent from a personal mobile number, not a company sender ID",
      "The real link goes to payment-help.xyz, hidden behind a familiar-looking name",
      "Small 'fee' scams are designed so you don't think twice before paying"
    ]
  },
  {
    type: "login",
    url: "https://bharatdigitalbank.example/login",
    brand: "Bharat Digital Bank",
    secure: true,
    note: "You opened this page by typing the bank's address yourself.",
    answer: "legit",
    category: "Login page",
    clues: [
      "The address is the bank's real domain, spelled correctly",
      "You reached it by typing the address, not by clicking a message",
      "It only asks for your user ID and password, not your OTP or card details"
    ]
  },
  {
    type: "login",
    url: "http://bharatdigitalbank.secure-login-verify.co/login",
    brand: "Bharat Digital Bank",
    secure: false,
    note: "You reached this page from a link in an SMS.",
    askOtp: true,
    answer: "phish",
    category: "Fake login page",
    clues: [
      "The real domain here is secure-login-verify.co; the bank's name is just a prefix",
      "No padlock: the page is not using HTTPS",
      "It asks for your OTP and card PIN on the same page, which a real bank never does"
    ]
  },
  {
    type: "email",
    fromName: "HR Team - Nimbus Careers",
    fromEmail: "nimbus.hr.recruit@gmail.example",
    to: "you@mail.example",
    subject: "Congratulations! Selected for Work From Home role - ₹45,000/month",
    time: "Today, 10:05 AM",
    body: "Dear Candidate,\n\nYou are shortlisted for a Data Entry role with salary ₹45,000/month. No interview required.\n\nTo confirm your seat, pay the refundable registration fee of ₹1,999 here: [[nimbus-careers.com/confirm|http://nimbus-jobs-offer.top/pay]]\n\nOffer valid for 6 hours only.\n\nRegards,\nHR Team",
    answer: "phish",
    category: "Fake job offer",
    clues: [
      "Sent from a free email account, not a company domain",
      "\"No interview required\" plus a high salary is too good to be true",
      "Real employers never ask you to pay to get a job",
      "The link text says nimbus-careers.com but goes to nimbus-jobs-offer.top"
    ]
  },
  {
    type: "sms",
    sender: "AD-QPAYIN",
    time: "3:27 PM",
    body: "Rs.2,500 has been requested from you by RAHUL K via QuickPay. Approve with your UPI PIN to RECEIVE the money.",
    answer: "phish",
    category: "UPI collect request",
    clues: [
      "This is a collect request: approving it SENDS money, it never receives it",
      "You never need to enter your UPI PIN to receive money",
      "A stranger is relying on you misreading the request"
    ]
  },
  {
    type: "email",
    fromName: "Northfield Institute Exam Cell",
    fromEmail: "examcell@college.example.edu",
    to: "you@college.example.edu",
    subject: "Semester exam timetable published",
    time: "Mon, 9:00 AM",
    body: "Dear Students,\n\nThe end-semester exam timetable has been published on the student portal. Please log in to the portal directly to view your schedule.\n\nExam Cell",
    answer: "legit",
    category: "Official notice",
    clues: [
      "Sent from the college's own domain to your college address",
      "No link, attachment or request for details",
      "Asks you to log in to the portal directly, the safe way to do it"
    ]
  },
  {
    type: "sms",
    sender: "VM-TNPWRB",
    time: "8:45 PM",
    body: "Dear consumer, your electricity will be DISCONNECTED tonight at 9:30 PM as your last bill is not updated. Call our officer immediately: 98xxxxx113",
    answer: "phish",
    category: "Electricity disconnection",
    clues: [
      "Extreme urgency: disconnection within the hour",
      "Asks you to call a personal mobile number instead of the official helpline",
      "These calls usually end with a request to install a screen-sharing app"
    ]
  },
  {
    type: "email",
    fromName: "StreamMax",
    fromEmail: "support@streamrnax.example",
    to: "you@mail.example",
    subject: "Your payment failed - update billing to keep watching",
    time: "Today, 6:12 AM",
    body: "Hi,\n\nWe couldn't process your last payment. Your StreamMax account will be suspended.\n\nUpdate your card details here: [[streammax.example/billing|http://streamrnax.example/billing]]\n\nThe StreamMax Team",
    answer: "phish",
    category: "Lookalike domain",
    clues: [
      "Look closely: streamrnax uses \"rn\" to imitate \"m\"",
      "Generic greeting (\"Hi\") instead of your name",
      "Payment problems should be fixed inside the app, not through an email link"
    ]
  },
  {
    type: "sms",
    sender: "BX-BDBANK",
    time: "12:30 PM",
    body: "Rs.5,000.00 debited from A/c XX4417 on 15-Dec to FreshMart. Not you? Call 1800-XXX-0000 (number on the back of your card). -Bharat Digital Bank",
    answer: "legit",
    category: "Bank alert",
    clues: [
      "Sent from the bank's registered sender ID",
      "Only shows the last digits of the account",
      "No link, and it points you to the number printed on your own card"
    ]
  },
  {
    type: "email",
    fromName: "Income Tax Refund Dept",
    fromEmail: "refund@itr-refund-gov.example",
    to: "you@mail.example",
    subject: "You are eligible for a tax refund of ₹15,490",
    time: "Today, 1:16 PM",
    body: "Dear Taxpayer,\n\nAfter the latest calculation, you are eligible for a refund of ₹15,490.\n\nSubmit your bank account number and debit card details to receive it within 24 hours: [[incometax.gov.example/refund|http://itr-refund-gov.example/claim]]\n\nRefund Department",
    answer: "phish",
    category: "Fake government refund",
    clues: [
      "Government domains don't look like itr-refund-gov.example",
      "Refunds go to your registered bank account automatically; nobody needs your card details",
      "Free money plus a 24-hour deadline is a classic bait"
    ]
  }
];
