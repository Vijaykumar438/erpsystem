export interface SampleProductProfile {
  productCode: string;
  productDescription: string;
  fallbackUnitPrice: number;
  orderQuantities: number[];
  tactTime: number;
  plant: string;
  transportMode: string;
  priority: 'low' | 'normal' | 'high';
}

export interface SampleCustomerProfile {
  name: string;
  paymentTerms: string;
  deliveryLocations: string[];
  preferredProducts: string[];
}

export const SAMPLE_PRODUCT_PROFILES: Record<string, SampleProductProfile> = {
  'Ball-Green': {
    productCode: 'Ball-Green',
    productDescription: 'Ball-Green',
    fallbackUnitPrice: 2.4,
    orderQuantities: [1200, 1800, 2400, 3000],
    tactTime: 2.8,
    plant: 'Main Plant',
    transportMode: 'Road',
    priority: 'normal',
  },
  'Ball-Blue': {
    productCode: 'Ball-Blue',
    productDescription: 'Ball-Blue',
    fallbackUnitPrice: 2.55,
    orderQuantities: [1000, 1600, 2200, 2800],
    tactTime: 3.1,
    plant: 'North Plant',
    transportMode: 'Road',
    priority: 'high',
  },
  'Ball-Orange': {
    productCode: 'Ball-Orange',
    productDescription: 'Ball-Orange',
    fallbackUnitPrice: 2.7,
    orderQuantities: [1500, 2100, 2700, 3300],
    tactTime: 2.9,
    plant: 'South Plant',
    transportMode: 'Road',
    priority: 'normal',
  },
};

export const SAMPLE_CUSTOMERS: SampleCustomerProfile[] = [
  {
    name: 'Apex Playgoods Retail',
    paymentTerms: 'Net 30',
    deliveryLocations: [
      '18 Logistics Park, Bhiwandi, Maharashtra 421302',
      '44 Retail Hub Road, Navi Mumbai, Maharashtra 400705',
    ],
    preferredProducts: ['Ball-Green', 'Ball-Blue'],
  },
  {
    name: 'BrightKids Wholesale',
    paymentTerms: 'Net 45',
    deliveryLocations: [
      '125 School Supply Avenue, Bengaluru, Karnataka 560048',
      '20 Industrial Estate, Mysuru, Karnataka 570018',
    ],
    preferredProducts: ['Ball-Blue', 'Ball-Orange'],
  },
  {
    name: 'Metro Toy Distributors',
    paymentTerms: 'Net 30',
    deliveryLocations: [
      '77 Market Yard Road, Pune, Maharashtra 411037',
      '9 Warehouse Lane, Ahmedabad, Gujarat 382405',
    ],
    preferredProducts: ['Ball-Green', 'Ball-Orange'],
  },
  {
    name: 'Horizon School Supplies',
    paymentTerms: 'Advance 40%, Balance on Delivery',
    deliveryLocations: [
      '52 Education Park, Hyderabad, Telangana 500081',
    ],
    preferredProducts: ['Ball-Green'],
  },
  {
    name: 'Southline Sports Mart',
    paymentTerms: 'Net 60',
    deliveryLocations: [
      '31 Stadium Service Road, Chennai, Tamil Nadu 600058',
      '14 Harbour Retail Estate, Kochi, Kerala 682011',
    ],
    preferredProducts: ['Ball-Orange', 'Ball-Blue'],
  },
  {
    name: 'Unity Promotions Private Limited',
    paymentTerms: 'COD',
    deliveryLocations: [
      '3 Event Fulfilment Center, Delhi 110020',
    ],
    preferredProducts: ['Ball-Green', 'Ball-Blue', 'Ball-Orange'],
  },
];

export const SAMPLE_OPERATORS = [
  'Ravi Kumar',
  'Meena S',
  'Arjun Patel',
  'Priya Nair',
  'Karthik R',
];

export const SAMPLE_INSPECTORS = [
  'Anita Joseph',
  'K. Srinivas',
  'Harish Menon',
  'Shalini Verma',
];

export const SAMPLE_LOGISTICS = [
  {
    vehicleNumber: 'TN-01-AB-1234',
    driverName: 'Suresh Kumar',
    driverContact: '+91-9876501001',
  },
  {
    vehicleNumber: 'KA-05-CD-2418',
    driverName: 'Ramesh Gowda',
    driverContact: '+91-9876501002',
  },
  {
    vehicleNumber: 'MH-12-EF-7788',
    driverName: 'Vikram Patil',
    driverContact: '+91-9876501003',
  },
  {
    vehicleNumber: 'TS-09-GH-4556',
    driverName: 'Naveen Reddy',
    driverContact: '+91-9876501004',
  },
];

export function getSampleProductProfile(productCode: string): SampleProductProfile {
  return SAMPLE_PRODUCT_PROFILES[productCode] || {
    productCode,
    productDescription: productCode,
    fallbackUnitPrice: 2.5,
    orderQuantities: [1000, 1500, 2000],
    tactTime: 3,
    plant: 'Main Plant',
    transportMode: 'Road',
    priority: 'normal',
  };
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}