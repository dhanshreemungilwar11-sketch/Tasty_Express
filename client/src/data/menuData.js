// Static brand content. The menu itself now lives in MySQL and is
// loaded from the API (see src/hooks/useMenu.js).
const IMG_BASE =
  "https://raw.githubusercontent.com/dhanshree-11/TastyExpress_1/main/";

export const testimonials = [
  {
    name: "Aditi R.",
    rating: 5,
    quote:
      "Absolutely love the paneer wrap! It's spicy, fresh, and fills me up every time.",
  },
  {
    name: "Neeraj T.",
    rating: 4,
    quote: "Their chocolate blast shake is heaven. Super thick and chocolaty!",
  },
  {
    name: "Shruti M.",
    rating: 5,
    quote: "Great service and lovely atmosphere. Fries are crispy and flavorful!",
  },
];

export const brand = {
  name: "Tasty Express",
  tagline: "Your Hunger, Our Express Mission!",
  logo: IMG_BASE + "Screenshot 2025-05-11 135557.png",
  heroDish: { name: "Cheese Burst Burger", price: 119, image: IMG_BASE + "still-life-delicious-american-hamburger.jpg" },
  phone: "8261077665",
  email: "contact@tastyexpress.com",
  address: "Vasudev Nagar, Nagpur",
  hours: [
    { days: "Monday – Friday", time: "11:00 AM – 10:00 PM" },
    { days: "Saturday – Sunday", time: "10:00 AM – 11:00 PM" },
  ],
};
