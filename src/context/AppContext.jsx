import { createContext, useContext, useState, useEffect } from "react";

// Translations
const translations = {
  en: {
    // Navbar
    home: "Home",
    patientLogin: "Patient Login",
    doctorLogin: "Doctor Login",
    
    // Dashboard
    dashboard: "Dashboard",
    skinAnalysis: "Skin Analysis",
    appointments: "Appointments",
    myReports: "My Reports",
    findDoctors: "Find Doctors",
    settings: "Settings",
    signOut: "Sign Out",
    
    // Dashboard content
    patientDashboard: "Patient Dashboard",
    welcomeTo: "Welcome to your personal skin health space.",
    yourSkinHealthJourney: "YOUR SKIN HEALTH JOURNEY",
    hello: "Hello",
    welcomeBack: "Welcome Back!",
    takeStepTowards: "Take a step towards understanding your skin. Start your AI-assisted skin screening today.",
    startSkinAnalysis: "Start Skin Analysis",
    
    // Quick Actions
    quickActions: "Quick Actions",
    accessYourSkinHealth: "Access your skin health services.",
    aiSkinAnalysis: "AI Skin Analysis",
    uploadYourSkinImage: "Upload your skin image and enter symptoms.",
    findDermatologists: "Find Dermatologists",
    exploreSkinSpecialists: "Explore skin specialists for consultation.",
    bookAppointment: "Book Appointment",
    manageOrRequest: "Manage or request a consultation with a dermatologist.",
    
    // Recent Activity
    recentActivity: "Recent Activity",
    yourLatestActivities: "Your latest skin health activities.",
    noRecentActivity: "No Recent Activity",
    activityWillAppear: "Your skin analysis and appointment activities will appear here.",
    startYourFirst: "Start Your First Analysis",
    
    // Statistics
    skinAnalyses: "Skin Analyses",
    totalScreeningRecords: "Total screening records",
    bookingRecords: "Booking records",
    myReportsCount: "My Reports",
    availableReports: "Available reports",
    
    // Settings
    profileSettings: "Profile Settings",
    manageYourAccount: "Manage your account information and preferences.",
    fullName: "Full Name",
    emailAddress: "Email Address",
    phoneNumber: "Phone Number",
    enterYourName: "Enter your name",
    enterYourEmail: "Enter your email",
    enterYourPhone: "Enter your phone number",
    
    notificationPreferences: "Notification Preferences",
    controlHowYouReceive: "Control how you receive updates and alerts.",
    pushNotifications: "Push Notifications",
    receiveNotificationsAbout: "Receive notifications about your appointments and analysis results",
    emailAlerts: "Email Alerts",
    getImportantUpdates: "Get important updates delivered to your email",
    
    privacySecurity: "Privacy & Security",
    manageYourData: "Manage your data and account security.",
    changePassword: "Change Password",
    updateYourPassword: "Update your account password",
    twoFactorAuth: "Two-Factor Authentication",
    addExtraSecurity: "Add an extra layer of security to your account",
    deleteAccount: "Delete Account",
    permanentlyDelete: "Permanently delete your account and all data",
    
    appearance: "Appearance",
    customizeHowAppLooks: "Customize how the app looks.",
    darkMode: "Dark Mode",
    switchToDarkTheme: "Switch to dark theme for better viewing at night",
    lightMode: "Light Mode",
    switchToLightTheme: "Switch to light theme",
    systemDefault: "System Default",
    useSystemTheme: "Use system theme settings",
    
    languageRegion: "Language & Region",
    setYourPreferred: "Set your preferred language.",
    language: "Language",
    english: "English",
    tamil: "தமிழ் (Tamil)",
    hindi: "हिन्दी (Hindi)",
    
    saveChanges: "Save Changes",
    settingsSaved: "Settings saved successfully!",
    
    // Skin Analysis
    aiSkinScreening: "AI SKIN SCREENING",
    uploadSkinImage: "Upload Skin Image",
    supportedFormats: "Supported formats: JPG, PNG. Max size: 5MB",
    removeImage: "Remove Image",
    symptomsDescription: "Symptoms Description",
    describeYourSymptoms: "Describe your symptoms (e.g., redness, itching, swelling)",
    preferredLanguage: "Preferred Language",
    symptomDuration: "Symptom Duration",
    selectDuration: "Select duration",
    lessThanWeek: "Less than 1 week",
    oneToFourWeeks: "1–4 weeks",
    oneToSixMonths: "1–6 months",
    moreThanSixMonths: "More than 6 months",
    submitForAnalysis: "Submit for Analysis",
    submitting: "Submitting...",
    
    // Doctors
    findADermatologist: "Find a Dermatologist",
    searchByLocation: "Search by location",
    searchDoctors: "Search doctors...",
    filters: "Filters",
    specialization: "Specialization",
    allSpecializations: "All Specializations",
    maxFee: "Max Fee",
    availableDay: "Available Day",
    anyDay: "Any Day",
    bookNow: "Book Now",
    viewOnMap: "View on Map",
    
    // Appointment
    bookAppointmentWith: "Book Appointment with",
    patientName: "Patient Name",
    date: "Date",
    time: "Time",
    notes: "Notes (Optional)",
    confirmBooking: "Confirm Booking",
    bookingConfirmed: "Booking Confirmed!",
    yourAppointment: "Your appointment has been booked successfully.",
    
    // My Appointments
    myAppointments: "My Appointments",
    viewYourAppointments: "View and manage your booked appointments.",
    noAppointmentsYet: "No Appointments Yet",
    bookYourFirst: "Book your first appointment with a dermatologist.",
    bookFirstAppointment: "Book First Appointment",
    cancelAppointment: "Cancel Appointment",
    
    // My Reports
    myReportsTitle: "My Reports",
    yourScreeningHistory: "YOUR SCREENING HISTORY",
    viewAllPrevious: "View all your previous skin screening results and analysis details.",
    loadingReports: "Loading your reports...",
    failedToLoad: "Failed to Load Reports",
    tryAgain: "Try Again",
    noReportsYet: "No Reports Yet",
    noReportsSubmitted: "You haven't submitted any skin screening requests yet. Start your first analysis to see results here.",
    predictedCondition: "Predicted Condition",
    confidence: "confidence",
    symptoms: "Symptoms:",
    clickToViewDetails: "Click to view full details",
    
    // Analysis Result
    screeningReport: "Screening Report",
    reviewYourSubmission: "Review your submitted information and AI screening output.",
    aiScreeningCompleted: "AI SCREENING COMPLETED",
    possibleCondition: "Possible Condition",
    imageReceived: "IMAGE RECEIVED",
    noReportSelected: "NO REPORT SELECTED",
    submitSkinScreening: "Submit a Skin Screening First",
    submitImageFromAnalysis: "Submit an image from the Skin Analysis page to send it to the backend and view your screening output here.",
    
    // Footer/Disclaimer
    importantHealthInfo: "Important Health Information",
    skinovaAiProvides: "Skinova AI provides informational screening support, not a medical diagnosis. Always consult a qualified dermatologist for medical advice.",
    
    // Common
    back: "Back",
    backToDashboard: "Back to Dashboard",
    loading: "Loading...",
    error: "Error",
    success: "Success",
    cancel: "Cancel",
    confirm: "Confirm",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    update: "Update",
    submit: "Submit",
    search: "Search",
    filter: "Filter",
    clear: "Clear",
    close: "Close",
  },
  
  ta: {
    // Navbar
    home: "முகப்பு",
    patientLogin: "நோயாளி உள்நுழைவு",
    doctorLogin: "மருத்துவர் உள்நுழைவு",
    
    // Dashboard
    dashboard: "டாஷ்போர்டு",
    skinAnalysis: "தோல் பகுப்பாய்வு",
    appointments: "நியமனங்கள்",
    myReports: "எனது அறிக்கைகள்",
    findDoctors: "மருத்துவர்களைக் கண்டறிய",
    settings: "அமைப்புகள்",
    signOut: "வெளியேறு",
    
    // Dashboard content
    patientDashboard: "நோயாளி டாஷ்போர்டு",
    welcomeTo: "உங்கள் தனிப்பட்ட தோல் ஆரோக்கிய இடத்திற்கு வரவேற்பு.",
    yourSkinHealthJourney: "உங்கள் தோல் ஆரோக்கிய பயணம்",
    hello: "வணக்கம்",
    welcomeBack: "மீண்டும் வருக!",
    takeStepTowards: "உங்கள் தோலைப் புரிந்துகொள்ள ஒரு அடி எடுக்கவும். இன்றே உங்கள் AI உதவியுடன் தோல் ஸ்கிரீனிங் தொடங்கவும்.",
    startSkinAnalysis: "தோல் பகுப்பாய்வைத் தொடங்கு",
    
    // Quick Actions
    quickActions: "விரைவு செயல்கள்",
    accessYourSkinHealth: "உங்கள் தோல் ஆரோக்கிய சேவைகளை அணுகவும்.",
    aiSkinAnalysis: "AI தோல் பகுப்பாய்வு",
    uploadYourSkinImage: "உங்கள் தோல் படத்தைப் பதிவேற்றி அறிகுறிகளை உள்ளிடவும்.",
    findDermatologists: "தோல் மருத்துவர்களைக் கண்டறிய",
    exploreSkinSpecialists: "ஆலோசனைக்கு தோல் நிபுணர்களை ஆராயுங்கள்.",
    bookAppointment: "நியமனம் பதிவு செய்ய",
    manageOrRequest: "தோல் மருத்துவருடன் ஆலோசனையை நிர்வகிக்கவும் அல்லது கோரவும்.",
    
    // Recent Activity
    recentActivity: "சமீபத்திய செயல்பாடுகள்",
    yourLatestActivities: "உங்கள் சமீபத்திய தோல் ஆரோக்கிய செயல்பாடுகள்.",
    noRecentActivity: "சமீபத்திய செயல்பாடு இல்லை",
    activityWillAppear: "உங்கள் தோல் பகுப்பாய்வு மற்றும் நியமன செயல்பாடுகள் இங்கே தோன்றும்.",
    startYourFirst: "உங்கள் முதல் பகுப்பாய்வைத் தொடங்கு",
    
    // Statistics
    skinAnalyses: "தோல் பகுப்பாய்வுகள்",
    totalScreeningRecords: "மொத்த ஸ்கிரீனிங் பதிவுகள்",
    bookingRecords: "முன்பதிவு பதிவுகள்",
    myReportsCount: "எனது அறிக்கைகள்",
    availableReports: "கிடைக்கக்கூடிய அறிக்கைகள்",
    
    // Settings
    profileSettings: "சுயவிவர அமைப்புகள்",
    manageYourAccount: "உங்கள் கணக்கு தகவல் மற்றும் விருப்பங்களை நிர்வகிக்கவும்.",
    fullName: "முழு பெயர்",
    emailAddress: "மின்னஞ்சல் முகவரி",
    phoneNumber: "தொலைபேசி எண்",
    enterYourName: "உங்கள் பெயரை உள்ளிடவும்",
    enterYourEmail: "உங்கள் மின்னஞ்சலை உள்ளிடவும்",
    enterYourPhone: "உங்கள் தொலைபேசி எண்ணை உள்ளிடவும்",
    
    notificationPreferences: "அறிவிப்பு விருப்பங்கள்",
    controlHowYouReceive: "புதுப்பிப்புகள் மற்றும் எச்சரிக்கைகளை எவ்வாறு பெறுவீர்கள் என்பதை கட்டுப்படுத்தவும்.",
    pushNotifications: "புஷ் அறிவிப்புகள்",
    receiveNotificationsAbout: "உங்கள் நியமனங்கள் மற்றும் பகுப்பாய்வு முடிவுகள் பற்றிய அறிவிப்புகளைப் பெறுங்கள்",
    emailAlerts: "மின்னஞ்சல் எச்சரிக்கைகள்",
    getImportantUpdates: "முக்கியமான புதுப்பிப்புகளை உங்கள் மின்னஞ்சலுக்குப் பெறுங்கள்",
    
    privacySecurity: "தனியுரிமை மற்றும் பாதுகாப்பு",
    manageYourData: "உங்கள் தரவு மற்றும் கணக்கு பாதுகாப்பை நிர்வகிக்கவும்.",
    changePassword: "கடவுச்சொல்லை மாற்று",
    updateYourPassword: "உங்கள் கணக்கு கடவுச்சொல்லைப் புதுப்பிக்கவும்",
    twoFactorAuth: "இரண்டு காரணி அங்கீகாரம்",
    addExtraSecurity: "உங்கள் கணக்கில் கூடுதல் பாதுகாப்பைச் சேர்க்கவும்",
    deleteAccount: "கணக்கை நீக்கு",
    permanentlyDelete: "உங்கள் கணக்கு மற்றும் எல்லா தரவையும் நிரந்தரமாக நீக்கவும்",
    
    appearance: "தோற்றம்",
    customizeHowAppLooks: "பயன்பாடு எப்படி தெரிகிறது என்பதை தனிப்பயனாக்கு.",
    darkMode: "இருண்ட பயன்முறை",
    switchToDarkTheme: "இரவில் சிறந்த பார்வைக்கு இருண்ட தீம் மாறவும்",
    lightMode: "ஒளி பயன்முறை",
    switchToLightTheme: "ஒளி தீம் மாறவும்",
    systemDefault: "கணினி இயல்புநிலை",
    useSystemTheme: "கணினி தீம் அமைப்புகளைப் பயன்படுத்தவும்",
    
    languageRegion: "மொழி & பிராந்தியம்",
    setYourPreferred: "உங்கள் விருப்பமான மொழியை அமைக்கவும்.",
    language: "மொழி",
    english: "English",
    tamil: "தமிழ்",
    hindi: "हिन्दी",
    
    saveChanges: "மாற்றங்களை சேமி",
    settingsSaved: "அமைப்புகள் வெற்றிகரமாக சேமிக்கப்பட்டன!",
    
    // Skin Analysis
    aiSkinScreening: "AI தோல் ஸ்கிரீனிங்",
    uploadSkinImage: "தோல் படத்தைப் பதிவேற்று",
    supportedFormats: "ஆதரிக்கப்படும் வடிவங்கள்: JPG, PNG. அதிகபட்ச அளவு: 5MB",
    removeImage: "படத்தை அகற்று",
    symptomsDescription: "அறிகுறிகள் விளக்கம்",
    describeYourSymptoms: "உங்கள் அறிகுறிகளை விவரிக்கவும் (எ.கா., சிவப்பு, அரிப்பு, வீக்கம்)",
    preferredLanguage: "விருப்பமான மொழி",
    symptomDuration: "அறிகுறி காலம்",
    selectDuration: "காலத்தைத் தேர்ந்தெடுக்கவும்",
    lessThanWeek: "1 வாரத்திற்கும் குறைவு",
    oneToFourWeeks: "1-4 வாரங்கள்",
    oneToSixMonths: "1-6 மாதங்கள்",
    moreThanSixMonths: "6 மாதங்களுக்கு மேல்",
    submitForAnalysis: "பகுப்பாய்வுக்குச் சமர்ப்பிக்கவும்",
    submitting: "சமர்ப்பிக்கிறது...",
    
    // Doctors
    findADermatologist: "தோல் மருத்துவரைக் கண்டறிய",
    searchByLocation: "இருப்பிடம் மூலம் தேடு",
    searchDoctors: "மருத்துவர்களைத் தேடு...",
    filters: "வடிப்பான்கள்",
    specialization: "சிறப்பு",
    allSpecializations: "அனைத்து சிறப்புகளும்",
    maxFee: "அதிகபட்ச கட்டணம்",
    availableDay: "கிடைக்கக்கூடிய நாள்",
    anyDay: "எந்த நாளும்",
    bookNow: "இப்போது முன்பதிவு செய்யுங்கள்",
    viewOnMap: "வரைபடத்தில் காண்க",
    
    // Appointment
    bookAppointmentWith: "உடன் நியமனம் பதிவு செய்யுங்கள்",
    patientName: "நோயாளி பெயர்",
    date: "தேதி",
    time: "நேரம்",
    notes: "குறிப்புகள் (விருப்பத்தேர்வு)",
    confirmBooking: "முன்பதிவை உறுதிப்படுத்து",
    bookingConfirmed: "முன்பதிவு உறுதி செய்யப்பட்டது!",
    yourAppointment: "உங்கள் நியமனம் வெற்றிகரமாக முன்பதிவு செய்யப்பட்டது.",
    
    // My Appointments
    myAppointments: "எனது நியமனங்கள்",
    viewYourAppointments: "உங்கள் முன்பதிவு செய்யப்பட்ட நியமனங்களைக் காண்க மற்றும் நிர்வகிக்கவும்.",
    noAppointmentsYet: "இன்னும் நியமனங்கள் இல்லை",
    bookYourFirst: "தோல் மருத்துவருடன் உங்கள் முதல் நியமனத்தை முன்பதிவு செய்யுங்கள்.",
    bookFirstAppointment: "முதல் நியமனத்தை முன்பதிவு செய்யுங்கள்",
    cancelAppointment: "நியமனத்தை ரத்து செய்யுங்கள்",
    
    // My Reports
    myReportsTitle: "எனது அறிக்கைகள்",
    yourScreeningHistory: "உங்கள் ஸ்கிரீனிங் வரலாறு",
    viewAllPrevious: "உங்கள் முந்தைய அனைத்து தோல் ஸ்கிரீனிங் முடிவுகள் மற்றும் பகுப்பாய்வு விவரங்களைக் காண்க.",
    loadingReports: "உங்கள் அறிக்கைகள் ஏற்றப்படுகின்றன...",
    failedToLoad: "அறிக்கைகளை ஏற்ற முடியவில்லை",
    tryAgain: "மீண்டும் முயற்சி செய்யுங்கள்",
    noReportsYet: "இன்னும் அறிக்கைகள் இல்லை",
    noReportsSubmitted: "நீங்கள் இன்னும் எந்த தோல் ஸ்கிரீனிங் கோரிக்கைகளையும் சமர்ப்பிக்கவில்லை. முடிவுகளைக் காண உங்கள் முதல் பகுப்பாய்வைத் தொடங்குங்கள்.",
    predictedCondition: "கணிக்கப்பட்ட நிலை",
    confidence: "நம்பகத்தன்மை",
    symptoms: "அறிகுறிகள்:",
    clickToViewDetails: "முழு விவரங்களைக் காண கிளிக் செய்யுங்கள்",
    
    // Footer/Disclaimer
    importantHealthInfo: "முக்கியமான சுகாதார தகவல்",
    skinovaAiProvides: "Skinova AI தகவல் ஸ்கிரீனிங் ஆதரவை வழங்குகிறது, மருத்துவ நோயறிதல் அல்ல. மருத்துவ ஆலோசனைக்கு எப்போதும் தகுதிவாய்ந்த தோல் மருத்துவரை அணுகவும்.",
    
    // Common
    back: "பின்",
    backToDashboard: "டாஷ்போர்டுக்குத் திரும்பு",
    loading: "ஏற்றுகிறது...",
    error: "பிழை",
    success: "வெற்றி",
    cancel: "ரத்து செய்யுங்கள்",
    confirm: "உறுதிப்படுத்து",
    save: "சேமி",
    delete: "நீக்கு",
    edit: "திருத்து",
    update: "புதுப்பிப்பு",
    submit: "சமர்ப்பிக்கவும்",
    search: "தேடு",
    filter: "வடிப்பான்",
    clear: "அழி",
    close: "மூடு",
  }
};

// Theme styles
const themes = {
  light: {
    "--bg-primary": "#ffffff",
    "--bg-secondary": "#f5f9fb",
    "--bg-card": "#ffffff",
    "--text-primary": "#142d48",
    "--text-secondary": "#526477",
    "--text-muted": "#718096",
    "--border-color": "#e2e8f0",
    "--navy": "#142d48",
    "--teal": "#079e98",
    "--light-teal": "#eaf9f7",
  },
  dark: {
    "--bg-primary": "#0f172a",
    "--bg-secondary": "#1e293b",
    "--bg-card": "#1e293b",
    "--text-primary": "#f1f5f9",
    "--text-secondary": "#94a3b8",
    "--text-muted": "#64748b",
    "--border-color": "#334155",
    "--navy": "#f1f5f9",
    "--teal": "#14b8a6",
    "--light-teal": "#134e4a",
  }
};

// Create context
const AppContext = createContext();

export function AppProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("skinova_language") || "en";
  });
  
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("skinova_theme") || "light";
  });
  
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("skinova_settings");
    return saved ? JSON.parse(saved) : {
      notifications: true,
      emailAlerts: true,
    };
  });

  // Apply theme on mount and when theme changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem("skinova_language", language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem("skinova_theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("skinova_settings", JSON.stringify(settings));
  }, [settings]);

  function applyTheme(themeName) {
    const themeStyles = themes[themeName] || themes.light;
    const root = document.documentElement;
    
    Object.entries(themeStyles).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
    
    // Add/remove dark class on body for CSS selectors
    if (themeName === "dark") {
      document.body.classList.add("dark-theme");
      document.body.classList.remove("light-theme");
    } else {
      document.body.classList.add("light-theme");
      document.body.classList.remove("dark-theme");
    }
  }

  function t(key) {
    return translations[language]?.[key] || translations.en[key] || key;
  }

  function changeLanguage(newLang) {
    setLanguage(newLang);
  }

  function changeTheme(newTheme) {
    setTheme(newTheme);
  }

  function updateSettings(newSettings) {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }

  const value = {
    language,
    theme,
    settings,
    t,
    changeLanguage,
    changeTheme,
    updateSettings,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}

export { translations, themes };
