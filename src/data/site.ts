// All copy and images taken from alphaqatar.net (home, about-us and the service pages).

// ponytail: service detail pages, team, properties and career live on the current site, so those links point there
export const LIVE = 'https://alphaqatar.net';

export const site = {
  name: 'Alpha Group',
  title: 'Alpha Group • Real Estate & Facility Management in Qatar',
  description:
    'Alpha Group delivers all-encompassing real estate and facility management solutions from Qatar: leasing, facility management, hospitality & cleaning, maintenance, car services, laundry and cafeteria.',
  email: 'info@alphaqatar.net',
  phone: '+974 4006 4777',
  mobile: '+974 6009 3008',
  company: 'Alpha Real Estate WLL',
  address: 'CR No 177104, PO Box 60734, Al Khor – Qatar',
  iso9001: `${LIVE}/wp-content/uploads/2024/01/ISO-9001-2015.pdf`,
  iso45001: `${LIVE}/wp-content/uploads/2024/01/ISO-45001-2018.pdf`,
};

export const nav = [
  { label: 'Services', href: '#services' },
  { label: 'Properties', href: '#properties' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

// variant keeps the original card rhythm (square / wide) of the 2-column grid
export const services = [
  { name: 'Real Estate', slug: 'real-estate', tags: ['Leasing', 'Sales'], variant: 'Square', alt: 'Hand placing a small wooden house model among others on a table' },
  { name: 'Facility Management', slug: 'facility-management', tags: ['Commercial', 'Educational', 'Residential'], variant: 'Horizontal', alt: 'Facility managers working on a large touch-screen control table' },
  { name: 'Hospitality & Cleaning', slug: 'hospitality-cleaning', tags: ['Cleaning', 'Concierge'], variant: 'Horizontal', alt: 'Housekeeper making a bed with white linen in a bright guest room' },
  { name: 'Maintenance Services', slug: 'maintenance-services', tags: ['Civil', 'MEP'], variant: 'Square', alt: 'Technicians on ropes maintaining the facade and windows of a building' },
  { name: 'Car Services', slug: 'car-services', tags: ['Servicing', 'Repairs'], variant: 'Square', alt: 'Mechanic in a blue cap working on a car engine' },
  { name: 'Laundry', slug: 'laundry', tags: ['Wash & Fold', 'Dry Cleaning'], variant: 'Horizontal', alt: 'Laundry worker loading white linen into an industrial washing machine' },
  { name: 'Cafeteria', slug: 'cafeteria', tags: ['Hot Meals', 'Beverages'], variant: 'Horizontal', alt: 'Busy cafeteria counter with staff serving coffee and food' },
];

export const about = `Alpha Group is a renowned real estate and facility management company in Qatar, providing comprehensive solutions that include general maintenance, hospitality and cleaning services.

Our business is driven by customer satisfaction, integrity and commitment. Our management team has decades of experience in the industry, and we build long-lasting relationships by giving every client reliable, personalised and cost-effective solutions.

With our dedication to excellence, we have become a trusted partner for real estate and facility management.`;

export const values = [
  { title: 'Efficiency', icon: 'efficiency', text: 'Time is of utmost importance. We work diligently to provide fast and reliable solutions to our clients.' },
  { title: 'Trust', icon: 'trust', text: 'Our clients rely on us for reliable and trustworthy services, and we take that responsibility seriously.' },
  { title: 'Quality', icon: 'quality', text: 'Quality builds long-lasting relationships with our clients and keeps us a trusted partner in the industry.' },
];

// The site's testimonials carry no ratings or photos; `topic` is the service each one talks about.
export const testimonials = [
  { name: 'Khalid', topic: 'Maintenance', text: 'The work was completed efficiently and effectively, and the technician made sure to clean up after themselves before leaving. They also provided helpful tips to prevent future issues and answered any questions I had.' },
  { name: 'Muhammad Hassan', topic: 'Real Estate', text: 'I had an amazing experience working with Alpha Group. Their team of knowledgeable and friendly agents helped me navigate the complex world of real estate with ease.' },
  { name: 'Ruqayyah', topic: 'Hospitality & Cleaning', text: 'I recently had the pleasure of experiencing outstanding hospitality and cleaning service at a property, and I cannot speak highly enough about my experience. The staff provided exceptional service from the moment I arrived, greeting me with warm smiles and making me feel instantly welcome.' },
];

export const stats = [
  { value: '7', label: 'Services under one roof' },
  { value: 'ISO 9001', label: 'Quality management, 2015', href: site.iso9001 },
  { value: 'ISO 45001', label: 'Health & safety, 2018', href: site.iso45001 },
];

export const location =
  'Alpha Real Estate WLL is based in Al Khor, with easy access to Ras Laffan, Al Bayt Stadium and Lusail City. Call +974 4006 4777 or write to info@alphaqatar.net and our team will get back to you.';

// Names, roles and photos as listed on the homepage ("Meet Our Team").
export const team = [
  { name: 'Abdulla Thamer Mohammed Naser Al Hemaidi', role: 'Chairman', photo: 'team-1' },
  { name: 'Ali Mundaruthodi', role: 'Managing Director', photo: 'team-2' },
  { name: 'Abdul Majeed', role: 'General Manager', photo: 'team-3' },
  { name: 'Thwayyib Ali', role: 'Manager – Finance & Administration', photo: 'team-4' },
];

// Current listings from /properties. Sizes are left out: the site gives no unit for them.
export const properties = [
  { name: '5 BHK Villas', place: 'Al Khor', price: 'QR 18,000', specs: ['5 Beds', '5 Baths'], photo: 'property-villa-5bhk', url: `${LIVE}/property/19062-2/`, alt: 'Furnished villa dining and living area with a dark wood table and beige sofas' },
  { name: '6 BHK Villa', place: 'Al Khor', price: 'QR 16,500', specs: ['6 Beds', '5 Baths'], photo: 'property-villa-6bhk', url: `${LIVE}/property/19041-2/`, alt: 'Villa living room with leather sofas, marble floor and a staircase' },
  { name: 'Labor Accommodation', place: 'Al Khor', price: 'QR 4,000', specs: ['250 Rooms', '220 Baths'], photo: 'property-accommodation', url: `${LIVE}/property/19087-2/`, alt: 'Furnished accommodation room with two single beds and air conditioning' },
];
