import React, { createContext, useContext, useState } from 'react';

const translations = {
  EN: {
    // Navbar
    nav_home: 'Home',
    nav_rooms: 'Rooms',
    nav_about: 'About',
    nav_contact: 'Contact',
    nav_login: 'Login',
    nav_book_now: 'Book Now',
    nav_dashboard: 'Dashboard',
    nav_logout: 'Logout',

    // Hero
    hero_welcome: 'Welcome to Sacred Nashik',
    hero_tagline: 'Where the Godavari Blesses Every Stay',
    hero_desc: 'Experience authentic Maharashtrian hospitality in the heart of Panchavati, Nashik — steps away from the sacred Ramkund Ghat',

    // Search form
    search_title: 'Find Your Perfect Room',
    search_checkin: 'Check-In Date',
    search_checkout: 'Check-Out Date',
    search_room_type: 'Room Type',
    search_any_category: 'Any Category',
    search_guests: 'Guests',
    search_btn: 'Search',

    // Stats
    stat_rooms: 'Luxury Rooms',
    stat_years: 'Years of Excellence',
    stat_guests: 'Happy Guests',
    stat_rating: 'Average Rating',

    // Amenities section
    amenities_tag: 'Our Promise',
    amenities_title: 'Why Guests Love Us',
    amenities_desc: 'From spiritual serenity to modern luxury — we blend the best of both worlds in sacred Panchavati.',

    // Amenity items
    wifi_title: 'Free High-Speed WiFi',
    wifi_desc: 'Stay connected throughout your stay with complimentary broadband',
    restaurant_title: 'Multi-Cuisine Restaurant',
    restaurant_desc: 'Savour authentic Maharashtrian thali & continental delicacies',
    room_service_title: '24/7 Room Service',
    room_service_desc: 'Round-the-clock service so you\'re always comfortable',
    parking_title: 'Free Parking',
    parking_desc: 'Spacious secured parking for all guests',
    pool_title: 'Swimming Pool',
    pool_desc: 'Relax in our outdoor pool with serene garden views',
    security_title: '24/7 Security',
    security_desc: 'CCTV surveillance and trained security personnel',

    // About section
    about_tag: 'Our Story',
    about_title_line1: 'The Soul of Panchavati',
    about_title_line2: 'in Every Room',
    about_p1: 'Nestled in the holy city of Nashik, Panchavati Hotel has been a landmark of warm hospitality since 2009. Located near the sacred Ramkund Ghat on the banks of the Godavari river, we offer a serene retreat for pilgrims, families, and travellers alike.',
    about_p2: 'Our hotel combines authentic Maharashtrian charm with modern amenities — from air-conditioned rooms with river views to a restaurant serving traditional Nashik cuisine.',
    about_point1: 'Prime location — 2 minutes from Ramkund Ghat',
    about_point2: 'Air-conditioned rooms with scenic views',
    about_point3: 'Authentic Nashik & continental cuisine',
    about_point4: 'Easy access to Trimbakeshwar & Shirdi',
    about_explore: 'Explore Our Rooms',

    // Rooms section
    rooms_tag: 'Accommodation',
    rooms_title: 'Our Rooms & Suites',
    rooms_desc: 'Carefully designed spaces for the most comfortable stay in Nashik.',
    rooms_view_all: 'View All Rooms',
    rooms_per_night: 'per night',
    rooms_up_to: 'Up to',
    rooms_guests: 'guests',
    rooms_view_book: 'View & Book',
    rooms_available: 'Available',

    // Offer section
    offer_tag: 'Limited Time Offer',
    offer_title: 'Stay 2 Nights, Get Complimentary Breakfast!',
    offer_desc: 'Book any room for 2+ nights and enjoy free breakfast for 2 guests daily. Valid on all room categories.',
    offer_btn: 'Book Now & Save',

    // Testimonials
    reviews_tag: 'Guest Reviews',
    reviews_title: 'What Our Guests Say',
    reviews_desc: 'Real experiences from our valued guests.',

    // Contact
    contact_tag: 'Get In Touch',
    contact_title: 'Visit Panchavati Hotel, Nashik',
    contact_location: 'Our Location',
    contact_address: 'Near Ramkund Ghat, Panchavati, Nashik, Maharashtra 422003',
    contact_call: 'Call Us',
    contact_email: 'Email Us',

    // Footer
    footer_rights: 'All rights reserved.',

    // Rooms listing page
    rooms_page_title: 'Our Rooms',
    rooms_page_subtitle_available: 'rooms available',
    rooms_filter_heading: 'Filters',
    filter_checkin: 'Check-In',
    filter_checkout: 'Check-Out',
    filter_category: 'Category',
    filter_all_categories: 'All Categories',
    filter_guests: 'Guests',
    filter_price_range: 'Price Range (₹/night)',
    filter_min: 'Min',
    filter_max: 'Max',
    filter_apply: 'Apply Filters',
    filter_clear: 'Clear All',
    rooms_not_found: 'No rooms found',
    rooms_clear_filters: 'Clear filters',
    room_capacity: 'Capacity',
    room_floor: 'Floor',
    room_per_night: '/night',
    room_view_details: 'View Details',
    room_status_available: 'Available',
    room_status_unavailable: 'Unavailable',

    // RoomDetail / Booking page
    detail_room_prefix: 'Room',
    detail_amenities: 'Amenities',
    detail_pricing: 'Pricing',
    detail_base_rate: 'Base Rate',
    detail_seasonal_rate: 'Seasonal Rate',
    detail_book_heading: 'Book This Room',
    detail_checkin_label: 'Check-In',
    detail_checkout_label: 'Check-Out',
    detail_guests_label: 'Guests',
    detail_payment_label: 'Payment Method',
    detail_payment_online: 'Online (Card/UPI)',
    detail_payment_cash: 'Cash on Arrival',
    detail_special_req: 'Special Requests',
    detail_special_req_placeholder: 'Any special requests...',
    detail_nights: 'nights',
    detail_gst: 'GST (12%)',
    detail_total: 'Total',
    detail_confirm_btn: 'Confirm Booking',
    detail_login_to_book: 'Login to Book',
    detail_processing: 'Processing...',
    detail_not_found: 'Room not found',
    booking_success_title: 'Booking Confirmed!',
    booking_success_id: 'Booking ID:',
    booking_success_paid: 'Total Paid:',
    booking_view_bookings: 'View My Bookings',
    booking_error_dates: 'Please select check-in and check-out dates',
    booking_error_checkout: 'Check-out must be after check-in',
    booking_error_failed: 'Booking failed. Please try again.',
  },

  HI: {
    // Navbar
    nav_home: 'होम',
    nav_rooms: 'कमरे',
    nav_about: 'हमारे बारे में',
    nav_contact: 'संपर्क',
    nav_login: 'लॉगिन',
    nav_book_now: 'अभी बुक करें',
    nav_dashboard: 'डैशबोर्ड',
    nav_logout: 'लॉगआउट',

    // Hero
    hero_welcome: 'पवित्र नाशिक में स्वागत है',
    hero_tagline: 'जहाँ गोदावरी हर ठहराव को आशीर्वाद देती है',
    hero_desc: 'पंचवटी, नाशिक के हृदय में प्रामाणिक महाराष्ट्रीयन आतिथ्य का अनुभव करें — पवित्र रामकुंड घाट से कुछ कदम की दूरी पर',

    // Search form
    search_title: 'अपना आदर्श कमरा खोजें',
    search_checkin: 'चेक-इन तिथि',
    search_checkout: 'चेक-आउट तिथि',
    search_room_type: 'कमरे का प्रकार',
    search_any_category: 'कोई भी श्रेणी',
    search_guests: 'मेहमान',
    search_btn: 'खोजें',

    // Stats
    stat_rooms: 'लग्जरी कमरे',
    stat_years: 'उत्कृष्टता के वर्ष',
    stat_guests: 'खुश मेहमान',
    stat_rating: 'औसत रेटिंग',

    // Amenities section
    amenities_tag: 'हमारा वादा',
    amenities_title: 'मेहमान हमें क्यों पसंद करते हैं',
    amenities_desc: 'आध्यात्मिक शांति से लेकर आधुनिक विलासिता तक — हम पवित्र पंचवटी में दोनों दुनियाओं का सर्वश्रेष्ठ मिश्रण करते हैं।',

    // Amenity items
    wifi_title: 'मुफ्त हाई-स्पीड वाईफाई',
    wifi_desc: 'मानार्थ ब्रॉडबैंड के साथ अपने प्रवास के दौरान जुड़े रहें',
    restaurant_title: 'मल्टी-कुजीन रेस्तरां',
    restaurant_desc: 'प्रामाणिक महाराष्ट्रीयन थाली और कॉन्टिनेंटल व्यंजनों का आनंद लें',
    room_service_title: '24/7 रूम सर्विस',
    room_service_desc: 'चौबीसों घंटे सेवा ताकि आप हमेशा आरामदायक रहें',
    parking_title: 'मुफ्त पार्किंग',
    parking_desc: 'सभी मेहमानों के लिए विशाल सुरक्षित पार्किंग',
    pool_title: 'स्विमिंग पूल',
    pool_desc: 'शांत बगीचे के दृश्यों के साथ हमारे आउटडोर पूल में आराम करें',
    security_title: '24/7 सुरक्षा',
    security_desc: 'सीसीटीवी निगरानी और प्रशिक्षित सुरक्षा कर्मी',

    // About section
    about_tag: 'हमारी कहानी',
    about_title_line1: 'पंचवटी की आत्मा',
    about_title_line2: 'हर कमरे में',
    about_p1: 'नाशिक के पवित्र शहर में बसे, पंचवटी होटल 2009 से गर्मजोशी भरे आतिथ्य का एक मील का पत्थर रहा है। गोदावरी नदी के तट पर पवित्र रामकुंड घाट के पास स्थित, हम तीर्थयात्रियों, परिवारों और यात्रियों को एक शांत आश्रय प्रदान करते हैं।',
    about_p2: 'हमारा होटल प्रामाणिक महाराष्ट्रीयन आकर्षण को आधुनिक सुविधाओं के साथ जोड़ता है — नदी के दृश्यों के साथ वातानुकूलित कमरों से लेकर पारंपरिक नाशिक व्यंजन परोसने वाले रेस्तरां तक।',
    about_point1: 'प्रधान स्थान — रामकुंड घाट से 2 मिनट',
    about_point2: 'सुंदर दृश्यों के साथ वातानुकूलित कमरे',
    about_point3: 'प्रामाणिक नाशिक और कॉन्टिनेंटल व्यंजन',
    about_point4: 'त्र्यंबकेश्वर और शिर्डी तक आसान पहुंच',
    about_explore: 'हमारे कमरे देखें',

    // Rooms section
    rooms_tag: 'आवास',
    rooms_title: 'हमारे कमरे और सुइट्स',
    rooms_desc: 'नाशिक में सबसे आरामदायक प्रवास के लिए सावधानी से डिज़ाइन की गई जगहें।',
    rooms_view_all: 'सभी कमरे देखें',
    rooms_per_night: 'प्रति रात',
    rooms_up_to: 'तक',
    rooms_guests: 'मेहमान',
    rooms_view_book: 'देखें और बुक करें',
    rooms_available: 'उपलब्ध',

    // Offer section
    offer_tag: 'सीमित समय ऑफर',
    offer_title: '2 रात रुकें, मुफ्त नाश्ता पाएं!',
    offer_desc: 'किसी भी कमरे को 2+ रात के लिए बुक करें और प्रतिदिन 2 मेहमानों के लिए मुफ्त नाश्ते का आनंद लें। सभी कमरे श्रेणियों पर मान्य।',
    offer_btn: 'अभी बुक करें और बचाएं',

    // Testimonials
    reviews_tag: 'अतिथि समीक्षाएं',
    reviews_title: 'हमारे मेहमान क्या कहते हैं',
    reviews_desc: 'हमारे मूल्यवान मेहमानों के वास्तविक अनुभव।',

    // Contact
    contact_tag: 'संपर्क करें',
    contact_title: 'पंचवटी होटल, नाशिक आएं',
    contact_location: 'हमारा स्थान',
    contact_address: 'रामकुंड घाट के पास, पंचवटी, नाशिक, महाराष्ट्र 422003',
    contact_call: 'हमें कॉल करें',
    contact_email: 'हमें ईमेल करें',

    // Footer
    footer_rights: 'सर्वाधिकार सुरक्षित।',

    // Rooms listing page
    rooms_page_title: 'हमारे कमरे',
    rooms_page_subtitle_available: 'कमरे उपलब्ध',
    rooms_filter_heading: 'फ़िल्टर',
    filter_checkin: 'चेक-इन',
    filter_checkout: 'चेक-आउट',
    filter_category: 'श्रेणी',
    filter_all_categories: 'सभी श्रेणियां',
    filter_guests: 'मेहमान',
    filter_price_range: 'मूल्य सीमा (₹/रात)',
    filter_min: 'न्यूनतम',
    filter_max: 'अधिकतम',
    filter_apply: 'फ़िल्टर लागू करें',
    filter_clear: 'सब साफ़ करें',
    rooms_not_found: 'कोई कमरा नहीं मिला',
    rooms_clear_filters: 'फ़िल्टर साफ़ करें',
    room_capacity: 'क्षमता',
    room_floor: 'मंजिल',
    room_per_night: '/रात',
    room_view_details: 'विवरण देखें',
    room_status_available: 'उपलब्ध',
    room_status_unavailable: 'अनुपलब्ध',

    // RoomDetail / Booking page
    detail_room_prefix: 'कमरा',
    detail_amenities: 'सुविधाएं',
    detail_pricing: 'मूल्य',
    detail_base_rate: 'आधार दर',
    detail_seasonal_rate: 'मौसमी दर',
    detail_book_heading: 'यह कमरा बुक करें',
    detail_checkin_label: 'चेक-इन',
    detail_checkout_label: 'चेक-आउट',
    detail_guests_label: 'मेहमान',
    detail_payment_label: 'भुगतान विधि',
    detail_payment_online: 'ऑनलाइन (कार्ड/यूपीआई)',
    detail_payment_cash: 'आगमन पर नकद',
    detail_special_req: 'विशेष अनुरोध',
    detail_special_req_placeholder: 'कोई विशेष अनुरोध...',
    detail_nights: 'रात',
    detail_gst: 'जीएसटी (12%)',
    detail_total: 'कुल',
    detail_confirm_btn: 'बुकिंग की पुष्टि करें',
    detail_login_to_book: 'बुक करने के लिए लॉगिन करें',
    detail_processing: 'प्रक्रिया हो रही है...',
    detail_not_found: 'कमरा नहीं मिला',
    booking_success_title: 'बुकिंग की पुष्टि हो गई!',
    booking_success_id: 'बुकिंग आईडी:',
    booking_success_paid: 'कुल भुगतान:',
    booking_view_bookings: 'मेरी बुकिंग देखें',
    booking_error_dates: 'कृपया चेक-इन और चेक-आउट तिथि चुनें',
    booking_error_checkout: 'चेक-आउट, चेक-इन के बाद होना चाहिए',
    booking_error_failed: 'बुकिंग विफल। कृपया पुनः प्रयास करें।',
  },

  MR: {
    // Navbar
    nav_home: 'मुखपृष्ठ',
    nav_rooms: 'खोल्या',
    nav_about: 'आमच्याबद्दल',
    nav_contact: 'संपर्क',
    nav_login: 'लॉगिन',
    nav_book_now: 'आत्ता बुक करा',
    nav_dashboard: 'डॅशबोर्ड',
    nav_logout: 'लॉगआउट',

    // Hero
    hero_welcome: 'पवित्र नाशिकमध्ये स्वागत आहे',
    hero_tagline: 'जिथे गोदावरी प्रत्येक मुक्कामाला आशीर्वाद देते',
    hero_desc: 'पंचवटी, नाशिकच्या हृदयात खऱ्या महाराष्ट्रीय आतिथ्याचा अनुभव घ्या — पवित्र रामकुंड घाटापासून काही पावलांवर',

    // Search form
    search_title: 'तुमची आदर्श खोली शोधा',
    search_checkin: 'चेक-इन तारीख',
    search_checkout: 'चेक-आउट तारीख',
    search_room_type: 'खोलीचा प्रकार',
    search_any_category: 'कोणतीही श्रेणी',
    search_guests: 'पाहुणे',
    search_btn: 'शोधा',

    // Stats
    stat_rooms: 'लक्झरी खोल्या',
    stat_years: 'उत्कृष्टतेची वर्षे',
    stat_guests: 'आनंदी पाहुणे',
    stat_rating: 'सरासरी रेटिंग',

    // Amenities section
    amenities_tag: 'आमचे वचन',
    amenities_title: 'पाहुणे आम्हाला का आवडतात',
    amenities_desc: 'आध्यात्मिक शांतीपासून आधुनिक विलासिता पर्यंत — आम्ही पवित्र पंचवटीत दोन्ही जगांतील सर्वोत्तम एकत्र करतो.',

    // Amenity items
    wifi_title: 'मोफत हाय-स्पीड वाय-फाय',
    wifi_desc: 'मानार्थ ब्रॉडबँडसह तुमच्या मुक्कामात कनेक्ट राहा',
    restaurant_title: 'मल्टी-कुझीन रेस्टॉरंट',
    restaurant_desc: 'खऱ्या महाराष्ट्रीय थाळी आणि कॉन्टिनेंटल पदार्थांचा आस्वाद घ्या',
    room_service_title: '२४/७ रूम सर्विस',
    room_service_desc: 'चोवीस तास सेवा जेणेकरून तुम्ही नेहमी आरामदायक राहाल',
    parking_title: 'मोफत पार्किंग',
    parking_desc: 'सर्व पाहुण्यांसाठी प्रशस्त सुरक्षित पार्किंग',
    pool_title: 'जलतरण तलाव',
    pool_desc: 'शांत बागेच्या दृश्यांसह आमच्या मैदानी तलावात आराम करा',
    security_title: '२४/७ सुरक्षा',
    security_desc: 'सीसीटीव्ही पाळत आणि प्रशिक्षित सुरक्षा कर्मचारी',

    // About section
    about_tag: 'आमची कथा',
    about_title_line1: 'पंचवटीचा आत्मा',
    about_title_line2: 'प्रत्येक खोलीत',
    about_p1: 'नाशिकच्या पवित्र शहरात वसलेले, पंचवटी हॉटेल 2009 पासून उबदार आदरातिथ्याचा एक खुणावणारा टप्पा आहे. गोदावरी नदीच्या काठावर पवित्र रामकुंड घाटाजवळ स्थित, आम्ही यात्रेकरू, कुटुंबे आणि प्रवाश्यांसाठी एक शांत विश्रामस्थान देतो.',
    about_p2: 'आमचे हॉटेल खऱ्या महाराष्ट्रीय आकर्षणाला आधुनिक सुविधांसह जोडते — नदी दृश्यांसह वातानुकूलित खोल्यांपासून ते पारंपरिक नाशिक पाककृती देणाऱ्या रेस्टॉरंटपर्यंत.',
    about_point1: 'उत्कृष्ट स्थान — रामकुंड घाटापासून २ मिनिट',
    about_point2: 'सुंदर दृश्यांसह वातानुकूलित खोल्या',
    about_point3: 'खऱ्या नाशिक आणि कॉन्टिनेंटल पाककृती',
    about_point4: 'त्र्यंबकेश्वर आणि शिर्डीला सहज प्रवेश',
    about_explore: 'आमच्या खोल्या पहा',

    // Rooms section
    rooms_tag: 'निवास',
    rooms_title: 'आमच्या खोल्या आणि सुइट्स',
    rooms_desc: 'नाशिकमधील सर्वात आरामदायक मुक्कामासाठी काळजीपूर्वक डिझाइन केलेली जागा.',
    rooms_view_all: 'सर्व खोल्या पहा',
    rooms_per_night: 'प्रति रात्र',
    rooms_up_to: 'पर्यंत',
    rooms_guests: 'पाहुणे',
    rooms_view_book: 'पहा आणि बुक करा',
    rooms_available: 'उपलब्ध',

    // Offer section
    offer_tag: 'मर्यादित वेळ ऑफर',
    offer_title: '२ रात्री राहा, मोफत नाश्ता मिळवा!',
    offer_desc: 'कोणत्याही खोलीसाठी २+ रात्रींसाठी बुक करा आणि दररोज २ पाहुण्यांसाठी मोफत नाश्त्याचा आनंद घ्या. सर्व खोल्यांच्या श्रेणींवर वैध.',
    offer_btn: 'आत्ता बुक करा आणि बचत करा',

    // Testimonials
    reviews_tag: 'पाहुण्यांचे अभिप्राय',
    reviews_title: 'आमचे पाहुणे काय म्हणतात',
    reviews_desc: 'आमच्या मूल्यवान पाहुण्यांचे खरे अनुभव.',

    // Contact
    contact_tag: 'संपर्क साधा',
    contact_title: 'पंचवटी हॉटेल, नाशिकला भेट द्या',
    contact_location: 'आमचे स्थान',
    contact_address: 'रामकुंड घाटाजवळ, पंचवटी, नाशिक, महाराष्ट्र ४२२००३',
    contact_call: 'आम्हाला कॉल करा',
    contact_email: 'आम्हाला ईमेल करा',

    // Footer
    footer_rights: 'सर्व हक्क राखीव.',

    // Rooms listing page
    rooms_page_title: 'आमच्या खोल्या',
    rooms_page_subtitle_available: 'खोल्या उपलब्ध',
    rooms_filter_heading: 'फिल्टर',
    filter_checkin: 'चेक-इन',
    filter_checkout: 'चेक-आउट',
    filter_category: 'श्रेणी',
    filter_all_categories: 'सर्व श्रेणी',
    filter_guests: 'पाहुणे',
    filter_price_range: 'किंमत मर्यादा (₹/रात्र)',
    filter_min: 'किमान',
    filter_max: 'कमाल',
    filter_apply: 'फिल्टर लागू करा',
    filter_clear: 'सर्व साफ करा',
    rooms_not_found: 'कोणतीही खोली सापडली नाही',
    rooms_clear_filters: 'फिल्टर साफ करा',
    room_capacity: 'क्षमता',
    room_floor: 'मजला',
    room_per_night: '/रात्र',
    room_view_details: 'तपशील पहा',
    room_status_available: 'उपलब्ध',
    room_status_unavailable: 'अनुपलब्ध',

    // RoomDetail / Booking page
    detail_room_prefix: 'खोली',
    detail_amenities: 'सुविधा',
    detail_pricing: 'किंमत',
    detail_base_rate: 'मूळ दर',
    detail_seasonal_rate: 'हंगामी दर',
    detail_book_heading: 'ही खोली बुक करा',
    detail_checkin_label: 'चेक-इन',
    detail_checkout_label: 'चेक-आउट',
    detail_guests_label: 'पाहुणे',
    detail_payment_label: 'भुगतानाची पद्धत',
    detail_payment_online: 'ऑनलाइन (कार्ड/यूपीआय)',
    detail_payment_cash: 'आगमनावर रोख',
    detail_special_req: 'विशेष विनंती',
    detail_special_req_placeholder: 'काही विशेष विनंती...',
    detail_nights: 'रात्री',
    detail_gst: 'जीएसटी (12%)',
    detail_total: 'एकूण',
    detail_confirm_btn: 'बुकिंग निश्चित करा',
    detail_login_to_book: 'बुक करण्यासाठी लॉगिन करा',
    detail_processing: 'प्रक्रिया सुरू आहे...',
    detail_not_found: 'खोली सापडली नाही',
    booking_success_title: 'बुकिंग निश्चित झाली!',
    booking_success_id: 'बुकिंग आयडी:',
    booking_success_paid: 'एकूण भुगतान:',
    booking_view_bookings: 'माझ्या बुकिंग पहा',
    booking_error_dates: 'कृपया चेक-इन आणि चेक-आउट तारीख निवडा',
    booking_error_checkout: 'चेक-आउट, चेक-इन नंतर असणे आवश्यक आहे',
    booking_error_failed: 'बुकिंग अयशस्वी. कृपया पुन्हा प्रयत्न करा.',
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('ph_lang') || 'EN');

  const switchLang = (l) => {
    setLang(l);
    localStorage.setItem('ph_lang', l);
  };

  const t = (key) => translations[lang]?.[key] || translations['EN'][key] || key;

  return (
    <LanguageContext.Provider value={{ lang, switchLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
