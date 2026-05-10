require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const City = require('../models/City');
const Flight = require('../models/Flight');
const Ticket = require('../models/Ticket');
const Admin = require('../models/Admin');

const citiesOfTurkey = [
  "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Amasya", "Ankara", "Antalya", "Artvin", "Aydın", "Balıkesir",
  "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur", "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli",
  "Diyarbakır", "Edirne", "Elazığ", "Erzincan", "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane", "Hakkari",
  "Hatay", "Isparta", "Mersin", "Istanbul", "Izmir", "Kars", "Kastamonu", "Kayseri", "Kırklareli", "Kırşehir",
  "Kocaeli", "Konya", "Kütahya", "Malatya", "Manisa", "Kahramanmaraş", "Mardin", "Muğla", "Muş", "Nevşehir",
  "Niğde", "Ordu", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas", "Tekirdağ", "Tokat",
  "Trabzon", "Tunceli", "Şanlıurfa", "Uşak", "Van", "Yozgat", "Zonguldak", "Aksaray", "Bayburt", "Karaman",
  "Kırıkkale", "Batman", "Şırnak", "Bartın", "Ardahan", "Iğdır", "Yalova", "Karabük", "Kilis", "Osmaniye", "Düzce"
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nanajet');
    console.log('MongoDB Connected for Seeding');

    await City.deleteMany();
    await Flight.deleteMany();
    await Ticket.deleteMany();
    await Admin.deleteMany();

    const cityDocs = citiesOfTurkey.map((name, index) => ({
      city_id: (index + 1).toString().padStart(2, '0'),
      city_name: name
    }));
    
    const createdCities = await City.insertMany(cityDocs);
    console.log('Cities seeded');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    await Admin.create({
      username: 'admin',
      password: hashedPassword
    });
    console.log('Admin seeded');

    // sample flights
    const istanbul = createdCities.find(c => c.city_name === 'Istanbul');
    const ankara = createdCities.find(c => c.city_name === 'Ankara');
    const izmir = createdCities.find(c => c.city_name === 'Izmir');
    const antalya = createdCities.find(c => c.city_name === 'Antalya');

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const flights = [
      {
        flight_id: 'TK101',
        from_city: istanbul._id,
        to_city: ankara._id,
        departure_time: new Date(tomorrow.setHours(10, 0, 0, 0)),
        arrival_time: new Date(tomorrow.setHours(11, 30, 0, 0)),
        price: 1500,
        seats_total: 180,
        seats_available: 180
      },
      {
        flight_id: 'TK102',
        from_city: ankara._id,
        to_city: izmir._id,
        departure_time: new Date(tomorrow.setHours(14, 0, 0, 0)),
        arrival_time: new Date(tomorrow.setHours(15, 30, 0, 0)),
        price: 1200,
        seats_total: 150,
        seats_available: 150
      },
      {
        flight_id: 'TK103',
        from_city: izmir._id,
        to_city: antalya._id,
        departure_time: new Date(tomorrow.setHours(18, 0, 0, 0)),
        arrival_time: new Date(tomorrow.setHours(19, 15, 0, 0)),
        price: 1800,
        seats_total: 200,
        seats_available: 200
      }
    ];

    await Flight.insertMany(flights);
    console.log('Flights seeded');

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

seedData();
